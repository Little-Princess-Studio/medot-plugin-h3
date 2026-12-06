# H3 plugin

Independent model plugin (`generation-h3`) shared by game templates. It owns H3
model requirements, generation adapter metadata and precision controls.
Requires `generation-backend`. The existing local INT8/INT4 workflows remain
available; MiniMax cloud generation is explicitly not integrated.

Build from the matching editor checkout:
`npm run template:pack -- vendor/medot-plugin-h3`.

See `docs/model-plugins.md` in the host for backend builds and installation.
