# pxzc ‐ Pixlr PXZ compressor

Compresses Pixlr PXZ files to smaller PXTZ files. YMMV.

Select a PXZ file to compress it, or select a PXTZ to decompress it. All processing is done locally.

[https://clay.is-a.dev/pxzc](https://clay.is-a.dev/pxzc)

## How it works

1. Decompress the PXZ. Like every other file on your computer, it's just a zip file.
2. If destructive mode is enabled, convert images to WebP. If it doesn't end up smaller, keep the original.
3. If destructive mode is enabled, also rename the image files to have shorter names.
4. Replace long property names in the project data (name, opacity, etc.) with plain numbers.
5. Convert the project data from JSON to MessagePack.
6. If told to do so, delete the thumbnail.
7. Package everything into a tarball.
8. Compress the tarball with Zstandard.

---

&copy; 2026 Clay\
Not affiliated with Pixlr Pte. Ltd.

<details><summary>MIT License</summary>

Copyright (c) 2026 Clay

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

</details>
