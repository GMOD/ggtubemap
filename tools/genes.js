// Genes from a GFF3, GTF or BED file as columns for R: a whole file's text,
// or the rows a tabix index finds over one stretch of a contig
import { TabixIndexedFile } from '@gmod/tabix'

import { genesFromText } from './geneFiles.ts'
import { rangeFile } from './v8-host.mjs'

const STRANDS = new Map([
  [1, '+'],
  [-1, '-'],
])

function geneColumns(genes) {
  return {
    name: genes.map(g => g.name),
    contig: genes.map(g => g.refName),
    start: genes.map(g => g.start),
    end: genes.map(g => g.end),
    strand: genes.map(g => STRANDS.get(g.strand) ?? '.'),
    exon_gene: genes.flatMap((g, i) => g.exons.map(() => i + 1)),
    exon_start: genes.flatMap(g => g.exons.map(e => e.start)),
    exon_end: genes.flatMap(g => g.exons.map(e => e.end)),
  }
}

// A BED row's second and third fields are whole numbers, and a GFF3 or GTF
// row's third is its type. Any of the first rows decides, so a BED file with
// a line of column names over it is still BED
function formatOf(text) {
  const isBed = text
    .split('\n', 1000)
    .some(line => /^[^\t]*\t\d+\t\d+(\t|\r?$)/.test(line))
  return isBed ? 'bed' : 'gff3'
}

function genesOf(text) {
  return geneColumns(genesFromText(text, formatOf(text)))
}

globalThis.genesFromText = function (text) {
  return JSON.stringify(genesOf(text))
}

function openFile(location) {
  return rangeFile('ggtubemap:::fetch_range', 'ggtubemap:::fetch_size', location)
}

globalThis.genesInRange = async function ({ file, index, contigs, start, end }) {
  const tabix = new TabixIndexedFile({
    filehandle: openFile(file),
    [/\.csi$/i.test(index.replace(/[?#].*$/, '')) ? 'csiFilehandle' : 'tbiFilehandle']:
      openFile(index),
  })
  const indexed = await tabix.getReferenceSequenceNames()
  const contig = contigs.find(name => indexed.includes(name))
  const lines = []
  if (contig !== undefined) {
    await tabix.getLines(contig, start, end, {
      lineCallback: line => {
        lines.push(line)
      },
    })
  }
  return JSON.stringify({
    found: contig !== undefined,
    indexed: indexed.slice(0, 5),
    genes: genesOf(lines.join('\n')),
  })
}
