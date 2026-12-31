# Rscript tools/readme-figures.R, from the package root
devtools::load_all(quiet = TRUE)
library(ggplot2)

# autoplot(tubemap, ...) plus `extra`, the map `width` inches wide, with room
# for the ruler and `legend`, and for the caption of a folded one
save <- function(name, tubemap, width, ..., xlim = NULL, ylim = NULL, legend = 0.35,
                 extra = NULL) {
  map <- tubemap_size(tubemap, px_per_in = 1, xlim = xlim, ruler = FALSE)
  px_per_in <- map[["width"]] / width
  if (!is.null(tubemap$fold)) legend <- legend + 0.15
  size <- tubemap_size(tubemap, px_per_in, legend = legend, xlim = xlim, ylim = ylim)
  ggsave(file.path("man/figures", name),
         autoplot(tubemap, ..., xlim = xlim, ylim = ylim) + extra,
         width = size[["width"]], height = size[["height"]], dpi = 150,
         device = ragg::agg_png)
}

gallery <- 7
short_names <- scale_fill_tubemap(name = NULL, labels = function(x) {
  ifelse(is.na(x), "no one haplotype", sub("#0$", "", sub("#[^#]*$", "", x)))
})

ex6 <- tubemap_layout(tubemap_example("example-6"))
save("example-6.png", ex6, 9, xlim = c(0, 1300), legend = 0.6,
     extra = theme(legend.text = element_text(size = 6)))

hla_reads <- tubemap_layout(tubemap_example("hla-a"))
hla_x <- tubemap_x(hla_reads, c(29943400, 29943500))
save("hla-a.png", hla_reads, gallery, reads = aes(fill = follows), xlim = hla_x,
     legend = 0.5, extra = short_names)
grch38_reads <- tubemap_layout(tubemap_example("hla-a-grch38"))
grch38_x <- tubemap_x(grch38_reads, c(29943400, 29943500))
save("hla-a-grch38.png", grch38_reads, gallery, xlim = grch38_x, legend = 0,
     extra = theme(legend.position = "none"))

mismatch_count <- function(tubemap, xlim) {
  shown <- tubemap$mismatches[tubemap$mismatches$x >= xlim[1] & tubemap$mismatches$x <= xlim[2], ]
  sprintf("%d mismatches on %d reads", nrow(shown), length(unique(shown$read)))
}
panel_height <- function(tubemap, xlim, legend) {
  width <- tubemap_size(tubemap, px_per_in = 1, xlim = xlim, ruler = FALSE)[["width"]]
  tubemap_size(tubemap, width / gallery, legend = legend, xlim = xlim)[["height"]] + 0.3
}
heights <- c(panel_height(grch38_reads, grch38_x, 0), panel_height(hla_reads, hla_x, 0.5))
ggsave("man/figures/hla-a-vs-grch38.png",
       patchwork::wrap_plots(
         autoplot(grch38_reads, xlim = grch38_x) + theme(legend.position = "none") +
           ggtitle(paste("On GRCh38 alone:", mismatch_count(grch38_reads, grch38_x))),
         autoplot(hla_reads, reads = aes(fill = follows), xlim = hla_x) + short_names +
           ggtitle(paste("On the HPRC graph:", mismatch_count(hla_reads, hla_x))),
         ncol = 1, heights = heights
       ),
       width = gallery + 0.2, height = sum(heights), dpi = 150, device = ragg::agg_png)

chrm_graph <- tubemap_example("hprc-chrM")
chrm_names <- vapply(chrm_graph$tracks, `[[`, "", "name")
chrm_graph$tracks <- chrm_graph$tracks[chrm_names == "GRCh38#0#chrM" |
                                         grepl("^(HG00438|HG00735|HG02886)#", chrm_names)]
chrm <- tubemap_layout(chrm_graph, nodes = list(encoding = list(width = list(scale = list(type = "log")))),
                       facet = "sample_name")
save("hprc-chrM-facets.png", chrm, gallery, reads = aes(fill = follows), mismatches = FALSE,
     legend = 0.5, extra = short_names)

walks <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-chr6-sequences-f8.GRCh38.walks.gz"
samples <- c("HG00097", "HG00099", "HG00126", "HG00128", "HG00133", "HG002",
             "HG00140", "HG00146")
haplotypes <- paste0(rep(samples, each = 2), "#", 1:2)

str <- read_gfa(walks, region = "chr6:160,653,940-160,654,130",
                haplotypes = c("CHM13#0", haplotypes[c(1, 3, 10, 13)]))
str_map <- tubemap_layout(str)
save("hprc-str.png", str_map, gallery, xlim = tubemap_x(str_map, c(160653972, 160654042)),
     legend = 0.5, extra = short_names)

hla <- read_gfa(walks, region = "chr6:29,942,850-29,943,250",
                haplotypes = c("CHM13#0", haplotypes[1:12]))
hla_map <- tubemap_layout(hla, nodes = list(encoding = list(width = list(scale = list(type = "log")))))
save("hprc-hla.png", hla_map, 9,
     xlim = tubemap_x(hla_map, c(29942850, 29943250)), legend = 0, extra = theme(legend.position = "none"))

genome <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"

# A window as the graph has it, banded, since 464 tubes side by side are
# taller than the page: whole, as wide as the folded map is drawn, and its
# first `crop` layout pixels at the folded map's scale
fold_figures <- function(name, region, crop, ...) {
  before <- tubemap_layout(read_gfa(genome, region = region),
                           nodes = list(encoding = list(width = list(scale = list(type = "log")))),
                           tubes = list(stat = "band"))
  none <- theme(legend.position = "none")
  save(paste0(name, "-before.png"), before, 9, legend = 0.1, extra = none)
  shown <- before$shapes[before$shapes$x <= crop, ]
  save(paste0(name, "-before-crop.png"), before, 9, xlim = c(0, crop),
       ylim = range(shown$y) + c(-20, 20), legend = 0, extra = none)
  folded <- tubemap_layout(read_gfa(genome, region = region, fold = 1000, ...))
  save(paste0(name, ".png"), folded, gallery, legend = 0.85, extra = short_names)
  message(sprintf("%s: %.0f layout px before, %.0f folded, %d and %d nodes",
                  name, diff(unlist(before$bounds[c("minX", "maxX")])),
                  diff(unlist(folded$bounds[c("minX", "maxX")])),
                  length(unique(before$nodes$name)), nrow(folded$nodes)))
}
fold_figures("fold-deletion", "chr1:72,298,000-72,349,000", 1700, cluster = TRUE)
fold_figures("fold-inversion", "chr16:75,204,000-75,225,000", 1250)

samples <- c("HG00099", "HG002", "HG00290")
genotypes <- tubemap_layout(
  read_gfa(genome, region = "chr1:72,298,000-72,349,000", fold = 1000, cluster = TRUE,
           haplotypes = paste0(rep(samples, each = 2), "#", 1:2)),
  facet = "sample"
)
allele <- genotypes$shapes$allele
genotypes$shapes$carries <- ifelse(allele == "GRCh38", "GRCh38",
                                   ifelse(startsWith(allele, "skips"), "skips 45.5 kb", "reads it"))
save("deletion-genotypes.png", genotypes, gallery, tubes = aes(fill = carries), legend = 0.65,
     extra = scale_fill_manual(values = c(GRCh38 = "black", "skips 45.5 kb" = "#dc2626",
                                          "reads it" = "#60a5fa"), name = NULL,
                               guide = guide_legend(order = 1)))

genes <- "https://jbrowse.org/demos/haplotubemap/grch38-refseq-genes.bed.gz"
gstm1_cut <- read_gfa(genome, region = "chr1:109,670,000-109,715,000", fold = 1000,
                      haplotypes = c("CHM13#0", "HG002#1"))
gstm1_names <- scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "GRCh38: has GSTM1",
                                                          "HG002#1" = "HG002#1: has GSTM1",
                                                          CHM13 = "CHM13: skips GSTM1"))
save("genes-without.png", tubemap_layout(gstm1_cut), gallery, legend = 0.55, extra = gstm1_names)
save("genes.png", tubemap_layout(gstm1_cut, genes = genes), gallery, legend = 0.7,
     extra = gstm1_names)

inversion_cut <- read_gfa(genome, region = "chr16:75,204,000-75,225,000", fold = 1000,
                          haplotypes = c("CHM13#0", "HG00097#1"))
inversion_names <- scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "GRCh38",
                                                              CHM13 = "CHM13: forward",
                                                              "HG00097#1" = "HG00097#1: inverted"))
save("inversion-haplotypes.png", tubemap_layout(inversion_cut), gallery, legend = 0.55,
     extra = inversion_names)

ctrb <- data.frame(
  name = c("CTRB2", "CTRB1"),
  start = c(75204102, 75218987),
  end = c(75207161, 75224924),
  strand = c("-", "+")
)
ctrb_map <- tubemap_layout(inversion_cut, genes = ctrb)
save("genes-data-frame.png", ctrb_map, gallery, legend = 0.7, extra = inversion_names)
ctrb_size <- tubemap_size(
  ctrb_map, tubemap_size(ctrb_map, px_per_in = 1, ruler = FALSE)[["width"]] / gallery,
  legend = 0.55
)
ggsave("man/figures/genes-custom.png",
       ggplot(ctrb_map) +
         geom_tubemap_tubes() +
         geom_tubemap_nodes() +
         geom_tubemap_genes(colour = "#1d4ed8", exon_fill = "#93c5fd") +
         scale_x_tubemap(ctrb_map) +
         coord_tubemap(ctrb_map) +
         theme_tubemap() +
         inversion_names,
       width = ctrb_size[["width"]], height = ctrb_size[["height"]], dpi = 150,
       device = ragg::agg_png)

c4_cut <- read_gfa(genome, region = "chr6:31,970,000-32,050,000", fold = 1000,
                   haplotypes = c("HG01081#1", "HG00146#2", "HG00133#1"))
c4_names <- scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "GRCh38: two copies of C4",
                                                       "HG01081#1" = "HG01081#1: three copies",
                                                       "HG00146#2" = "HG00146#2: one copy",
                                                       "HG00133#1" = "HG00133#1: C4B without the HERV"))
save("c4.png", tubemap_layout(c4_cut), gallery, legend = 0.55, extra = c4_names)
save("c4-genes.png", tubemap_layout(c4_cut, genes = genes), gallery, legend = 0.7,
     extra = c4_names)

rhd_cut <- read_gfa(genome, region = "chr1:25,240,000-25,360,000", fold = 5000,
                    haplotypes = c("CHM13#0", "HG01258#2"))
save("rhd.png", tubemap_layout(rhd_cut, genes = genes), gallery, legend = 0.7,
     extra = scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "GRCh38: has RHD",
                                                        CHM13 = "CHM13: has RHD",
                                                        "HG01258#2" = "HG01258#2: skips RHD")))

amylase_figure <- function(name, legend, ...) {
  cut <- read_gfa(genome, region = "chr1:103,550,000-103,800,000", fold = 5000,
                  cluster = TRUE, unabridged = TRUE, ...)
  save(name, tubemap_layout(cut, genes = genes), 9, legend = legend)
}
amylase_figure("amylase-all.png", 0.9)
amylase_figure("amylase.png", 1.1, min_haplotypes = 10)

arabidopsis <- "https://jbrowse.org/demos/arabidopsis_pangenome/arabidopsis-tair10-mc.TAIR10.walks.gz"
knob_cut <- read_gfa(arabidopsis, region = "Chr4:1,300,000-3,000,000", fold = 50000,
                     haplotypes = c("KBS-Mac-74#1", "Elh-2#1", "Nyl-7#1"))
save("inversion-megabase.png", tubemap_layout(knob_cut), gallery, legend = 0.55,
     extra = scale_fill_tubemap(name = NULL, labels = c(TAIR10 = "TAIR10 (Col-0)",
                                                        "KBS-Mac-74" = "KBS-Mac-74: as Col-0",
                                                        "Elh-2" = "Elh-2: other way",
                                                        "Nyl-7" = "Nyl-7: other way")))

own <- system.file("extdata", "HG01978_2.C4.bed", package = "ggtubemap")
third_cut <- read_gfa(genome, region = "chr6:31,972,047-32,055,647", fold = 1000,
                      haplotypes = "HG01978#2")
save("haplotype-genes.png", tubemap_layout(third_cut, genes = genes, haplotype_genes = own),
     gallery, legend = 0.7,
     extra = scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "GRCh38: two copies of C4",
                                                        "HG01978#2" = "HG01978#2: three copies")))

if (requireNamespace("ggbandage", quietly = TRUE)) {
  library(patchwork)
  tm <- tubemap_layout(str, nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  cut <- tempfile(fileext = ".gfa")
  writeLines(ggbandage::bandage_gfa(walks, "chr6:160,653,940-160,654,130",
                                    haplotypes = c("CHM13#0", haplotypes[c(1, 3, 10, 13)]),
                                    context = 0), cut)
  g <- ggbandage::bandage_layout(cut, walks = "HG00133#2#CM090065.1", width = 600, height = 200)
  ggsave("man/figures/with-ggbandage.png",
         autoplot(tm, xlim = tubemap_x(tm, c(160653940, 160654130))) / ggplot2::autoplot(g) + plot_layout(heights = c(1, 2)),
         width = 9, height = 8, dpi = 150, device = ragg::agg_png)
}

kiv2 <- tubemap_layout(read_gfa(genome, region = "chr6:160,614,798-160,647,758", fold = 1000,
                                haplotypes = c("CHM13#0", "HG00133#1", "HG00133#2", "HG00140#2"),
                                unabridged = FALSE))
save("length-only.png", kiv2, 9, legend = 0.65, extra = short_names,
     xlim = tubemap_x(kiv2, c(160636000, 160647758)))
