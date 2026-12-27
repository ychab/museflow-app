import { defineRouteMiddleware } from "@astrojs/starlight/route-data";

// GitHub does not edit a file through a symbolic link: "Edit page" must name it under `docs/`
export const onRequest = defineRouteMiddleware(({ locals }) => {
  const { editUrl } = locals.starlightRoute;
  if (editUrl)
    editUrl.pathname = editUrl.pathname
      .replace("website/src/content/docs/", "docs/")
      .replace("src/content/docs/", "docs/");
});
