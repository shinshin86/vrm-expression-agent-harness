# Publication Safety

This repository is intended to be public. Model-specific workspaces are usually private.

## Do Not Commit

- user VRM files
- generated VRM files
- VRMA files
- GLB/GLTF files
- raw agent logs
- screenshots containing private paths
- local absolute paths in docs

## License Rule

A generated VRM inherits the original model's license. If the original says redistribution is prohibited, the generated file must not be published.

## Sanitization Rule

Reports may mention filenames like `avatar.vrm`, but should avoid absolute local paths unless the user explicitly wants local-only notes.
