import { getConnectionStatus, saveTokens, setMode } from "@/lib/db";
import { syncVehicle } from "@/lib/tesla";

export async function GET() {
  return Response.json(getConnectionStatus());
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    clientId?: string;
    clientSecret?: string;
    refreshToken?: string;
    accessToken?: string;
    region?: string;
    vin?: string;
    mode?: "demo" | "live";
    sync?: boolean;
  };

  if (body.mode) setMode(body.mode);
  saveTokens({
    client_id: body.clientId,
    client_secret: body.clientSecret,
    refresh_token: body.refreshToken,
    access_token: body.accessToken,
    region: body.region,
    vin: body.vin,
  });

  if (body.sync) {
    try {
      const vehicle = await syncVehicle();
      return Response.json({ connection: getConnectionStatus(), vehicle });
    } catch (error) {
      return Response.json(
        {
          connection: getConnectionStatus(),
          error: error instanceof Error ? error.message : "Sync fehlgeschlagen",
        },
        { status: 502 },
      );
    }
  }

  return Response.json({ connection: getConnectionStatus() });
}
