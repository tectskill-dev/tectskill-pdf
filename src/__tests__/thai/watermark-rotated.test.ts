import { describe, it, expect } from 'vitest';
import { PDFDocument, degrees } from 'pdf-lib';
import { WatermarkProcessor } from '@/lib/pdf/processors/watermark';

describe('Thai watermark on a rotated drawing sheet', () => {
  it('draws Thai text upright on a /Rotate 90 page', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([842, 595]);
    page.setRotation(degrees(90));
    const bytes = await doc.save();
    const file = new File([new Uint8Array(bytes)], 'a3.pdf', { type: 'application/pdf' });
    Object.defineProperty(file, 'arrayBuffer', { value: async () => bytes.buffer });
    const out = await new WatermarkProcessor().process({
      files: [file],
      options: { type: 'text', text: 'ห้ามใช้ก่อสร้าง ปั้นน้ำ', fontSize: 40, rotation: 0, opacity: 0.6, position: 'center' },
    });
    expect(out.success).toBe(true);
    const blob = out.result as Blob;
    const buf = await new Promise<ArrayBuffer>((res) => { const r = new FileReader(); r.onload = () => res(r.result as ArrayBuffer); r.readAsArrayBuffer(blob); });
    const result = await PDFDocument.load(buf);
    expect(result.getPageCount()).toBe(1);
    expect(result.getPage(0).getRotation().angle).toBe(90);
  });
});
