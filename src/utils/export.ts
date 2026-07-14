import html2canvas from 'html2canvas-pro'
import jsPDF from 'jspdf'

export async function exportToImage(element: HTMLElement, filename: string) {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#f8fafc',
    logging: false,
  })
  const link = document.createElement('a')
  link.download = filename + '.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}

export async function exportToPDF(element: HTMLElement, filename: string) {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#f8fafc',
    logging: false,
  })

  const pdf = new jsPDF('p', 'mm', 'a4')
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const margin = 10

  const availableWidth = pageWidth - margin * 2
  const s = availableWidth / canvas.width
  const pageCanvasHeight = (pageHeight - margin * 2) / s

  let remainingHeight = canvas.height
  let pageCount = 0

  while (remainingHeight > 0) {
    if (pageCount > 0) { pdf.addPage() }

    const sourceY = pageCount * pageCanvasHeight
    const sliceHeight = Math.min(pageCanvasHeight, remainingHeight)

    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = canvas.width
    tempCanvas.height = sliceHeight
    const ctx = tempCanvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(canvas, 0, sourceY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight)
    }

    pdf.addImage(tempCanvas.toDataURL('image/png'), 'PNG', margin, margin, availableWidth, sliceHeight * s)
    remainingHeight -= pageCanvasHeight
    pageCount++
  }

  pdf.save(filename + '.pdf')
}
