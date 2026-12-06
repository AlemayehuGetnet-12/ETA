/**
 * @openapi
 * tags:
 *   name: Content
 *   description: Dynamic news, events, vacancies, publications, FAQ
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize, optionalAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const CONTENT_ROLES = ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "COMMS_OFFICER", "HR_OFFICER", "RECORDS_OFFICER", "DIRECTOR_GENERAL"];
const CONTENT_CODES = new Set(CONTENT_ROLES);
const canSeeDrafts = (req) => req.user?.roles?.some((r) => CONTENT_CODES.has(r) || r === "SUPER_ADMIN");
const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 80);

// ═════════════════════════════════════════════════════════════
// NEWS
// ═════════════════════════════════════════════════════════════

const newsSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  titleEn: z.string().min(2),
  titleAm: z.string().optional(),
  excerptEn: z.string().optional().nullable(),
  excerptAm: z.string().optional().nullable(),
  bodyEn: z.string().optional().nullable(),
  bodyAm: z.string().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  category: z.enum(["NEWS", "ANNOUNCEMENT", "ACHIEVEMENT"]).default("NEWS"),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

/**
 * @openapi
 * /news:
 *   get:
 *     tags: [Content]
 *     summary: List published news (public; ?all=true for admins)
 */
router.get("/news", optionalAuth, async (req, res) => {
  const showAll = req.query.all === "true";
  if (showAll && !canSeeDrafts(req)) return res.status(403).json({ error: "Admin access required to list unpublished content" });
  const where = showAll ? {} : { isPublished: true };
  const news = await prisma.newsArticle.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    include: { author: { select: { id: true, nameEn: true, nameAm: true, avatarUrl: true } } },
    ...(req.query.limit ? { take: parseInt(req.query.limit, 10) || 10 } : {}),
  });
  res.json(news);
});

/**
 * @openapi
 * /news/{slug}:
 *   get:
 *     tags: [Content]
 *     summary: Get one news article (public)
 */
router.get("/news/:slug", async (req, res) => {
  const article = await prisma.newsArticle.findUnique({
    where: { slug: req.params.slug },
    include: { author: { select: { id: true, nameEn: true, nameAm: true, avatarUrl: true } } },
  });
  if (!article || (!article.isPublished && req.query.preview !== "true")) {
    return res.status(404).json({ error: "Article not found" });
  }
  res.json(article);
});

/**
 * @openapi
 * /news:
 *   post:
 *     tags: [Content]
 *     summary: Create a news article
 */
router.post("/news", authenticate, authorize(...CONTENT_ROLES), validate(newsSchema), async (req, res) => {
  const { slug, ...rest } = req.body;
  let finalSlug = slug || slugify(req.body.titleEn);
  const dup = await prisma.newsArticle.findUnique({ where: { slug: finalSlug } });
  if (dup) finalSlug = `${finalSlug}-${Date.now().toString(36)}`;
  const article = await prisma.newsArticle.create({
    data: { ...rest, slug: finalSlug, authorId: req.user.id },
  });
  await logAudit(req, { action: "CREATE", resource: "NEWS", resourceId: article.id, after: { slug: finalSlug } });
  res.status(201).json(article);
});

/**
 * @openapi
 * /news/{id}:
 *   patch:
 *     tags: [Content]
 *     summary: Update a news article
 */
router.patch("/news/:id", authenticate, authorize(...CONTENT_ROLES), validate(newsSchema.partial()), async (req, res) => {
  const article = await prisma.newsArticle.findUnique({ where: { id: req.params.id } });
  if (!article) return res.status(404).json({ error: "Article not found" });
  const before = { titleEn: article.titleEn, isPublished: article.isPublished };
  const updated = await prisma.newsArticle.update({ where: { id: article.id }, data: req.body });
  await logAudit(req, { action: "UPDATE", resource: "NEWS", resourceId: article.id, before, after: { titleEn: updated.titleEn, isPublished: updated.isPublished } });
  res.json(updated);
});

/**
 * @openapi
 * /news/{id}:
 *   delete:
 *     tags: [Content]
 *     summary: Delete a news article
 */
router.delete("/news/:id", authenticate, authorize(...CONTENT_ROLES), async (req, res) => {
  const article = await prisma.newsArticle.findUnique({ where: { id: req.params.id } });
  if (!article) return res.status(404).json({ error: "Article not found" });
  await prisma.newsArticle.delete({ where: { id: article.id } });
  await logAudit(req, { action: "DELETE", resource: "NEWS", resourceId: article.id });
  res.json({ success: true });
});

// ═════════════════════════════════════════════════════════════
// EVENTS
// ═════════════════════════════════════════════════════════════

const eventSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  titleEn: z.string().min(2),
  titleAm: z.string().optional(),
  descriptionEn: z.string().optional().nullable(),
  descriptionAm: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  category: z.enum(["EVENT", "WORKSHOP", "CONFERENCE", "TRAINING"]).default("EVENT"),
  isPublished: z.boolean().default(true),
  startAt: z.string().datetime(),
  endAt: z.string().datetime().optional().nullable(),
});

/**
 * @openapi
 * /events:
 *   get:
 *     tags: [Content]
 *     summary: List events (public; upcoming/past filters)
 */
router.get("/events", optionalAuth, async (req, res) => {
  const { upcoming, past, all, limit } = req.query;
  if (all === "true" && !canSeeDrafts(req)) return res.status(403).json({ error: "Admin access required to list unpublished content" });
  const where = all === "true" ? {} : { isPublished: true };
  const now = new Date();
  if (upcoming === "true") where.startAt = { gte: now };
  if (past === "true") where.startAt = { lt: now };
  const events = await prisma.event.findMany({
    where,
    orderBy: past === "true" ? { startAt: "desc" } : { startAt: "asc" },
    ...(limit ? { take: parseInt(limit, 10) || 10 } : {}),
  });
  res.json(events);
});

/**
 * @openapi
 * /events/{slug}:
 *   get:
 *     tags: [Content]
 *     summary: Get one event (public)
 */
router.get("/events/:slug", async (req, res) => {
  const event = await prisma.event.findUnique({ where: { slug: req.params.slug } });
  if (!event) return res.status(404).json({ error: "Event not found" });
  res.json(event);
});

/**
 * @openapi
 * /events:
 *   post:
 *     tags: [Content]
 *     summary: Create an event
 */
router.post("/events", authenticate, authorize(...CONTENT_ROLES), validate(eventSchema), async (req, res) => {
  const { slug, ...rest } = req.body;
  let finalSlug = slug || slugify(req.body.titleEn);
  const dup = await prisma.event.findUnique({ where: { slug: finalSlug } });
  if (dup) finalSlug = `${finalSlug}-${Date.now().toString(36)}`;
  const event = await prisma.event.create({ data: { ...rest, slug: finalSlug } });
  await logAudit(req, { action: "CREATE", resource: "EVENT", resourceId: event.id, after: { slug: finalSlug } });
  res.status(201).json(event);
});

/**
 * @openapi
 * /events/{id}:
 *   patch:
 *     tags: [Content]
 *     summary: Update an event
 */
router.patch("/events/:id", authenticate, authorize(...CONTENT_ROLES), validate(eventSchema.partial()), async (req, res) => {
  const event = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!event) return res.status(404).json({ error: "Event not found" });
  const updated = await prisma.event.update({ where: { id: event.id }, data: req.body });
  await logAudit(req, { action: "UPDATE", resource: "EVENT", resourceId: event.id });
  res.json(updated);
});

/**
 * @openapi
 * /events/{id}:
 *   delete:
 *     tags: [Content]
 *     summary: Delete an event
 */
router.delete("/events/:id", authenticate, authorize(...CONTENT_ROLES), async (req, res) => {
  const event = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!event) return res.status(404).json({ error: "Event not found" });
  await prisma.event.delete({ where: { id: event.id } });
  await logAudit(req, { action: "DELETE", resource: "EVENT", resourceId: event.id });
  res.json({ success: true });
});

// ═════════════════════════════════════════════════════════════
// VACANCIES
// ═════════════════════════════════════════════════════════════

const vacancySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  titleEn: z.string().min(2),
  titleAm: z.string().optional(),
  descriptionEn: z.string().optional().nullable(),
  requirements: z.string().optional().nullable(),
  positionType: z.enum(["PERMANENT", "CONTRACT", "TEMPORARY"]).default("PERMANENT"),
  positions: z.number().int().min(1).default(1),
  deadline: z.string().datetime().optional().nullable(),
  isPublished: z.boolean().default(true),
  departmentId: z.string().optional().nullable(),
});

/**
 * @openapi
 * /vacancies:
 *   get:
 *     tags: [Content]
 *     summary: List published vacancies (public)
 */
router.get("/vacancies", optionalAuth, async (req, res) => {
  if (req.query.all === "true" && !canSeeDrafts(req)) return res.status(403).json({ error: "Admin access required to list unpublished content" });
  const where = req.query.all === "true" ? {} : { isPublished: true };
  const vacancies = await prisma.vacancy.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { department: { select: { id: true, code: true, nameEn: true, nameAm: true } } },
  });
  res.json(vacancies);
});

/**
 * @openapi
 * /vacancies/{slug}:
 *   get:
 *     tags: [Content]
 *     summary: Get one vacancy (public)
 */
router.get("/vacancies/:slug", async (req, res) => {
  const vacancy = await prisma.vacancy.findUnique({
    where: { slug: req.params.slug },
    include: { department: { select: { id: true, code: true, nameEn: true, nameAm: true } } },
  });
  if (!vacancy || !vacancy.isPublished) return res.status(404).json({ error: "Vacancy not found" });
  res.json(vacancy);
});

/**
 * @openapi
 * /vacancies:
 *   post:
 *     tags: [Content]
 *     summary: Post a vacancy
 */
router.post("/vacancies", authenticate, authorize(...CONTENT_ROLES), validate(vacancySchema), async (req, res) => {
  const { slug, ...rest } = req.body;
  let finalSlug = slug || slugify(req.body.titleEn);
  const dup = await prisma.vacancy.findUnique({ where: { slug: finalSlug } });
  if (dup) finalSlug = `${finalSlug}-${Date.now().toString(36)}`;
  const vacancy = await prisma.vacancy.create({ data: { ...rest, slug: finalSlug } });
  await logAudit(req, { action: "CREATE", resource: "VACANCY", resourceId: vacancy.id, after: { slug: finalSlug } });
  res.status(201).json(vacancy);
});

/**
 * @openapi
 * /vacancies/{id}:
 *   patch:
 *     tags: [Content]
 *     summary: Update a vacancy
 */
router.patch("/vacancies/:id", authenticate, authorize(...CONTENT_ROLES), validate(vacancySchema.partial()), async (req, res) => {
  const vacancy = await prisma.vacancy.findUnique({ where: { id: req.params.id } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });
  const updated = await prisma.vacancy.update({ where: { id: vacancy.id }, data: req.body });
  await logAudit(req, { action: "UPDATE", resource: "VACANCY", resourceId: vacancy.id });
  res.json(updated);
});

/**
 * @openapi
 * /vacancies/{id}:
 *   delete:
 *     tags: [Content]
 *     summary: Delete a vacancy
 */
router.delete("/vacancies/:id", authenticate, authorize(...CONTENT_ROLES), async (req, res) => {
  const vacancy = await prisma.vacancy.findUnique({ where: { id: req.params.id } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });
  await prisma.vacancy.delete({ where: { id: vacancy.id } });
  await logAudit(req, { action: "DELETE", resource: "VACANCY", resourceId: vacancy.id });
  res.json({ success: true });
});

// ═════════════════════════════════════════════════════════════
// PUBLICATIONS
// ═════════════════════════════════════════════════════════════

const publicationSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  titleEn: z.string().min(2),
  titleAm: z.string().optional(),
  description: z.string().optional().nullable(),
  category: z.enum(["REGULATION", "GUIDELINE", "REPORT", "STANDARD", "DIRECTIVE"]).default("REGULATION"),
  fileUrl: z.string().min(2),
  fileSize: z.number().int().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  isPublished: z.boolean().default(true),
});

/**
 * @openapi
 * /publications:
 *   get:
 *     tags: [Content]
 *     summary: List publications (public)
 */
router.get("/publications", optionalAuth, async (req, res) => {
  const { category, all } = req.query;
  if (all === "true" && !canSeeDrafts(req)) return res.status(403).json({ error: "Admin access required to list unpublished content" });
  const where = all === "true" ? {} : { isPublished: true };
  if (category) where.category = category;
  const publications = await prisma.publication.findMany({
    where,
    orderBy: { publishedAt: "desc" },
  });
  res.json(publications);
});

/**
 * @openapi
 * /publications:
 *   post:
 *     tags: [Content]
 *     summary: Publish a document/regulation
 */
router.post("/publications", authenticate, authorize(...CONTENT_ROLES), validate(publicationSchema), async (req, res) => {
  const { slug, ...rest } = req.body;
  let finalSlug = slug || slugify(req.body.titleEn);
  const dup = await prisma.publication.findUnique({ where: { slug: finalSlug } });
  if (dup) finalSlug = `${finalSlug}-${Date.now().toString(36)}`;
  const publication = await prisma.publication.create({ data: { ...rest, slug: finalSlug } });
  await logAudit(req, { action: "CREATE", resource: "PUBLICATION", resourceId: publication.id, after: { slug: finalSlug } });
  res.status(201).json(publication);
});

/**
 * @openapi
 * /publications/{id}:
 *   patch:
 *     tags: [Content]
 *     summary: Update a publication
 */
router.patch("/publications/:id", authenticate, authorize(...CONTENT_ROLES), validate(publicationSchema.partial()), async (req, res) => {
  const publication = await prisma.publication.findUnique({ where: { id: req.params.id } });
  if (!publication) return res.status(404).json({ error: "Publication not found" });
  const updated = await prisma.publication.update({ where: { id: publication.id }, data: req.body });
  await logAudit(req, { action: "UPDATE", resource: "PUBLICATION", resourceId: publication.id });
  res.json(updated);
});

/**
 * @openapi
 * /publications/{id}:
 *   delete:
 *     tags: [Content]
 *     summary: Delete a publication
 */
router.delete("/publications/:id", authenticate, authorize(...CONTENT_ROLES), async (req, res) => {
  const publication = await prisma.publication.findUnique({ where: { id: req.params.id } });
  if (!publication) return res.status(404).json({ error: "Publication not found" });
  await prisma.publication.delete({ where: { id: publication.id } });
  await logAudit(req, { action: "DELETE", resource: "PUBLICATION", resourceId: publication.id });
  res.json({ success: true });
});

// ═════════════════════════════════════════════════════════════
// FAQ
// ═════════════════════════════════════════════════════════════

const faqSchema = z.object({
  questionEn: z.string().min(3),
  questionAm: z.string().optional(),
  answerEn: z.string().min(3),
  answerAm: z.string().optional(),
  category: z.enum(["GENERAL", "SERVICES", "CAREERS", "TECHNICAL"]).default("GENERAL"),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

/**
 * @openapi
 * /faq:
 *   get:
 *     tags: [Content]
 *     summary: List active FAQ entries (public)
 */
router.get("/faq", async (req, res) => {
  const where = req.query.all === "true" ? {} : { isActive: true };
  if (req.query.category) where.category = req.query.category;
  const faqs = await prisma.faq.findMany({ where, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  res.json(faqs);
});

/**
 * @openapi
 * /faq:
 *   post:
 *     tags: [Content]
 *     summary: Create an FAQ entry
 */
router.post("/faq", authenticate, authorize(...CONTENT_ROLES), validate(faqSchema), async (req, res) => {
  const faq = await prisma.faq.create({ data: req.body });
  await logAudit(req, { action: "CREATE", resource: "FAQ", resourceId: faq.id, after: { questionEn: faq.questionEn } });
  res.status(201).json(faq);
});

/**
 * @openapi
 * /faq/{id}:
 *   patch:
 *     tags: [Content]
 *     summary: Update an FAQ entry
 */
router.patch("/faq/:id", authenticate, authorize(...CONTENT_ROLES), validate(faqSchema.partial()), async (req, res) => {
  const faq = await prisma.faq.findUnique({ where: { id: req.params.id } });
  if (!faq) return res.status(404).json({ error: "FAQ not found" });
  const updated = await prisma.faq.update({ where: { id: faq.id }, data: req.body });
  await logAudit(req, { action: "UPDATE", resource: "FAQ", resourceId: faq.id });
  res.json(updated);
});

/**
 * @openapi
 * /faq/{id}:
 *   delete:
 *     tags: [Content]
 *     summary: Delete an FAQ entry
 */
router.delete("/faq/:id", authenticate, authorize(...CONTENT_ROLES), async (req, res) => {
  const faq = await prisma.faq.findUnique({ where: { id: req.params.id } });
  if (!faq) return res.status(404).json({ error: "FAQ not found" });
  await prisma.faq.delete({ where: { id: faq.id } });
  await logAudit(req, { action: "DELETE", resource: "FAQ", resourceId: faq.id });
  res.json({ success: true });
});

export default router;
