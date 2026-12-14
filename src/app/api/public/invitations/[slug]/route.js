import { activeClient, publicInvitation } from "@/server/clients";
import { handler, json } from "@/server/http";

export const GET = handler(async (_request, ctx) => {
  const { slug } = await ctx.params;
  return json(publicInvitation(await activeClient(slug)));
});
