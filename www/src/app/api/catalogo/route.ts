import { getCatalog } from "@/lib/properties/server";

// Catálogo para los componentes de cliente que no lo reciben por props (Match).
export const dynamic = "force-static";
export const revalidate = 300;

export async function GET() {
  return Response.json(await getCatalog());
}
