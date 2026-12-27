
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let runId: string | null = null;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      throw new Error("Required Supabase environment variables are missing.");
    }

    const authorization = req.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Authentication required." }, 401);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: {
        headers: { Authorization: authorization },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !user) {
      return jsonResponse({ error: "Invalid authentication." }, 401);
    }

    const { data: isAdmin, error: adminError } =
      await userClient.rpc("is_admin");

    if (adminError || isAdmin !== true) {
      return jsonResponse({ error: "Administrator access required." }, 403);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    let requestBody: Record<string, unknown> = {};

    try {
      requestBody = await req.json();
    } catch {
      requestBody = {};
    }

    // First version is strictly Preview-only.
    const runType =
      requestBody.run_type === "retry" ? "retry" : "manual";

    const { data: run, error: runError } = await adminClient
      .from("catalogue_sync_runs")
      .insert({
        run_type: runType,
        execution_mode: "preview",
        status: "running",
        started_at: new Date().toISOString(),
        triggered_by: user.id,
        summary: {
          message: "Preview synchronization started.",
          automatic_application_enabled: false,
        },
        execution_metadata: {
          engine_version: "1.0.0",
          mode: "preview",
        },
      })
      .select("id")
      .single();

    if (runError || !run) {
      throw new Error(
        `Could not create synchronization run: ${runError?.message ?? "Unknown error"}`
      );
    }

    runId = run.id;

    const log = async (
      level: string,
      code: string,
      message: string,
      details: Record<string, unknown> = {},
      sourceId: string | null = null,
    ) => {
      const { error } = await adminClient
        .from("catalogue_sync_logs")
        .insert({
          run_id: runId,
          source_id: sourceId,
          log_level: level,
          event_code: code,
          message,
          details,
        });

      if (error) {
        throw new Error(`Could not write sync log: ${error.message}`);
      }
    };

    await log(
      "info",
      "SYNC_STARTED",
      "Catalogue synchronization preview started.",
      { triggered_by: user.id },
    );

    const { data: sources, error: sourcesError } = await adminClient
      .from("catalogue_sources")
      .select(
        "id,name,source_type,base_url,supported_data,is_active,priority,access_method",
      )
      .eq("is_active", true)
      .order("priority", { ascending: true });

    if (sourcesError) {
      throw new Error(`Could not load sources: ${sourcesError.message}`);
    }

    let sourcesChecked = 0;
    let recordsScanned = 0;

    for (const source of sources ?? []) {
      sourcesChecked++;

      if (
        source.access_method === "manual" ||
        !source.base_url
      ) {
        await log(
          "warning",
          "SOURCE_REQUIRES_MANUAL_REVIEW",
          `Source "${source.name}" was not scanned automatically.`,
          {
            source_name: source.name,
            access_method: source.access_method,
            base_url: source.base_url,
            reason: "No verified automatic adapter is configured.",
          },
          source.id,
        );

        continue;
      }

      await log(
        "warning",
        "SOURCE_ADAPTER_NOT_CONFIGURED",
        `Source "${source.name}" has no verified adapter yet.`,
        {
          source_name: source.name,
          access_method: source.access_method,
          supported_data: source.supported_data,
        },
        source.id,
      );
    }

    const summary = {
      message: "Preview run completed.",
      sources_found: sources?.length ?? 0,
      sources_checked: sourcesChecked,
      records_scanned: recordsScanned,
      changes_detected: 0,
      changes_applied: 0,
      automatic_application_enabled: false,
      notes: [
        "No external source adapter has been activated.",
        "No catalogue records were modified.",
        "No catalogue records were deleted.",
      ],
    };

    const { error: updateError } = await adminClient
      .from("catalogue_sync_runs")
      .update({
        status: "completed",
        completed_at: new Date().toISOString(),
        sources_checked: sourcesChecked,
        records_scanned: recordsScanned,
        changes_detected: 0,
        changes_applied: 0,
        changes_pending: 0,
        errors_count: 0,
        summary,
      })
      .eq("id", runId);

    if (updateError) {
      throw new Error(
        `Could not complete synchronization run: ${updateError.message}`
      );
    }

    await log(
      "info",
      "SYNC_COMPLETED",
      "Preview synchronization completed successfully.",
      summary,
    );

    return jsonResponse({
      success: true,
      run_id: runId,
      mode: "preview",
      summary,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected error.";

    if (runId) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL");
      const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

      if (supabaseUrl && serviceRoleKey) {
        const adminClient = createClient(supabaseUrl, serviceRoleKey);

        await adminClient
          .from("catalogue_sync_runs")
          .update({
            status: "failed",
            completed_at: new Date().toISOString(),
            errors_count: 1,
            summary: {
              message: "Synchronization failed.",
              error: message,
            },
          })
          .eq("id", runId);

        await adminClient.from("catalogue_sync_logs").insert({
          run_id: runId,
          log_level: "error",
          event_code: "SYNC_FAILED",
          message,
          details: {},
        });
      }
    }

    return jsonResponse(
      {
        success: false,
        run_id: runId,
        error: message,
      },
      500,
    );
  }
});