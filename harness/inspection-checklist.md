# Inspection Checklist

Record these in `INSPECTION.md`.

## GLB

- magic
- version
- declared length vs actual length
- JSON chunk offset and length
- BIN chunk offset and length

## VRM

- VRM 0.x or VRM 1.0
- exporter version
- spec version
- title
- author
- license fields

## Meshes

For each mesh:

- index
- name
- primitive count
- vertex count per primitive
- morph target count per primitive
- targetNames
- material indices

## Expressions

For VRM0:

- BlendShapeGroup name
- presetName
- binds
- materialValues

For VRM1:

- preset expressions
- custom expressions
- morph target binds

## Agent Notes

- face mesh candidate and evidence
- likely source morphs
- likely unsupported areas
- risk notes
