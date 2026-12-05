# Switchboard gallery

This is where people share themes and busy animations for [Switchboard](https://github.com/nullentropy/switchboard).

## Installing

Open Settings in Switchboard and go to the Appearance tab for themes or the Animations tab for animations. Scroll down to Gallery. You can click a theme to try it on your window first. When you find one you like, press Install.

## Sharing yours

In Switchboard, open Settings and press Export next to your theme or animation. Open the file it saves and add an `"author"` field with your name or GitHub handle:

```json
{
  "name": "Solarized Dark",
  "author": "nullentropy",
  "colors": { ... }
}
```

Put the file in `themes/` or `animations/` and open a pull request. The file name becomes its id, so pick something like `solarized-dark.json`.

A check runs on your pull request using the same rules Switchboard uses when it imports a file. On top of that, a theme needs to set every color token, every entry needs an author, and the name can't already be taken in the gallery. Exported themes already include every token, so you usually only need to add the author.

Once your pull request is merged, `index.json` is rebuilt automatically, so you don't need to edit it.
