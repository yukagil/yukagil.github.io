import { defineConfig } from "cf/config";

// 静的アセットだけの Worker。ビルドは `npm run build`（note の取得とプリレンダーを含む）で
// 済ませ、できた dist/ を `cf deploy ./dist` で配る。
export default defineConfig({
  worker: {
    name: "yukagil-portfolio",
    compatibilityDate: "2026-12-26",
    domains: ["yukagil.com"],
    assets: {
      // /services など React Router が受けるパスは index.html に返す
      notFoundHandling: "single-page-application",
    },
  },
});
