# Lab studio

The public Worker deploys with the main site. The admin Worker is deployed separately from the frontend directory. Its local studio/wrangler.jsonc contains the login allowlist and hostname and is excluded from Git. Back it up privately. Use the command below after editing the admin Worker or its HTML.

    npx wrangler@4.176.1 deploy -c studio/wrangler.jsonc

To enable Google Identity Services, register the studio HTTPS origin with a Web application OAuth client and set GOOGLE_CLIENT_ID with the following command. The client ID is public. Never use a Google client secret here.

    npx wrangler@4.176.1 secret put GOOGLE_CLIENT_ID -c studio/wrangler.jsonc

The password account requires a one-time activation code. The setup script generates a local code, an expiring verifier and a starting catalogue from the Cloudflare build. Only the verifier and catalogue belong in private storage. Never commit the setup code. Replacing the verifier does not reset an activated account.

## Editing

Choose Pages and select a page. Use Browse to expand a card and Edit to select a text block, image or link. Repeated content with the same original value in a section shares the override. The Changes tab lists these edits. A source change to the original text or section can require reapplying a replacement.

Members with photos appear in the carousel. Media entries appear below Our work. Anatomy accepts self-contained GLB 2.0 meshes without external resources. Files are publicly readable at their generated URLs immediately after upload. Use only public material. Removing an entry does not purge its file or historical revisions.

Drafts are held in the open tab. Publish saves one shared version to R2. History restores a previous version as a draft. Publish again to make the rollback live. Concurrent edits are checked against the version loaded when the studio opened.

Run the isolated tests with Node 24 from frontend using `node studio/test.mjs`. They use in-memory storage and never modify production.
