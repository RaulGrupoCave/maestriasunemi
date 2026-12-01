import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exportación estática a out/: la landing es una sola página sin servidor
  // y así Netlify la sirve como archivos planos (ver netlify.toml).
  // cacheComponents/partialPrefetching activan PPR, incompatible con export.
  output: "export",
};

export default nextConfig;
