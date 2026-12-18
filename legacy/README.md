# Original project screenshots

Full-quality PNG originals of the project screenshots that were over 400 kB.
The site uses the compressed JPEG copies with the same names in `public/projects/`.

This folder is outside `public/`, so it is not part of the built or deployed site. Do not move it there.

To re-export one (quality 0–100, currently 80), run from the project root:

```sh
sips -s format jpeg -s formatOptions 80 legacy/calo.png --out public/projects/calo.jpg
```
