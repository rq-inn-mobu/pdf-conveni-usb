// split_logic.js
// 最終確定版：90枚固定・実機検証準拠・誤検知なし

window.PDFLogic = {

  async buildChunksBySize(file) {

    const MAX_PAGES = 90;   // コンビニ実機基準
    const srcBuffer  = await file.arrayBuffer();
    const srcPdf     = await PDFLib.PDFDocument.load(srcBuffer);
    const totalPages = srcPdf.getPageCount();

    let currentPage = 1;
    let chunkIndex  = 1;
    const results   = [];

    while (currentPage <= totalPages) {

      const start = currentPage;
      const end   = Math.min(
        currentPage + MAX_PAGES - 1,
        totalPages
      );

      console.log("BUILD", start, end);

      const bytes = await this.buildPdfBytes(srcPdf, start, end);

      await window.FolderOutput.savePdf(bytes, chunkIndex);

      results.push({
        index: chunkIndex,
        start,
        end,
        pages: end - start + 1,
        bytes: bytes.length
      });

      const percent = Math.floor((end / totalPages) * 100);
      window.UI?.renderProgress?.(percent);

      chunkIndex++;
      currentPage = end + 1;
    }

    return results;
  },

  // PDF生成（元PDF → 新規PDF）
  async buildPdfBytes(srcPdf, startPage, endPage) {

    const newPdf = await PDFLib.PDFDocument.create();

    const indices = [];
    for (let p = startPage; p <= endPage; p++) {
      indices.push(p - 1);
    }

    const pages = await newPdf.copyPages(srcPdf, indices);
    pages.forEach(page => newPdf.addPage(page));

    return await newPdf.save();
  }
};
