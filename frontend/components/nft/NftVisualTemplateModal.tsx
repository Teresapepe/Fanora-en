"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, FileImage, Gem, LoaderCircle, Plus, Search, X } from "lucide-react";
import { api, uploadImage } from "@/lib/api/client";
import { apiErrorMessage } from "@/lib/api/errors";
import type { CommunityPostSummary, FanNftListing, MyCollection, NftVisualTemplate } from "@/lib/api/types";
import styles from "@/components/nft/NftVisualTemplateModal.module.css";

type Props = {
  open: boolean;
  templates: NftVisualTemplate[];
  selectedId: string;
  onClose: () => void;
  onSelect: (template: NftVisualTemplate) => void;
  onCreated: (template: NftVisualTemplate) => void;
};

type Tab = "library" | "posts" | "nfts" | "create";
type NftSource = { id: string; name: string; description: string; category: string; imageUrl: string; referenceUrls: string[] };

const PAGE_SIZE = 6;
const POST_PAGE_SIZE = 8;

function Pager({ page, total, pageSize = PAGE_SIZE, onChange }: { page: number; total: number; pageSize?: number; onChange: (page: number) => void }) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (pageCount <= 1) return null;
  return <div className={styles.pager}><button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft /></button><span>{page} / {pageCount}</span><button type="button" disabled={page >= pageCount} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight /></button></div>;
}

function MasonryImage({ src, alt }: { src: string; alt: string }) {
  // The source dimensions are unknown until load; the natural ratio is required for the masonry layout.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={styles.masonryImage} />;
}

export default function NftVisualTemplateModal({ open, templates, selectedId, onClose, onSelect, onCreated }: Props) {
  const [tab, setTab] = useState<Tab>("library");
  const [posts, setPosts] = useState<CommunityPostSummary[]>([]);
  const [nfts, setNfts] = useState<NftSource[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedPost, setSelectedPost] = useState<CommunityPostSummary | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Fan Merch");
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [referenceUrls, setReferenceUrls] = useState<string[]>([]);
  const [busy, setBusy] = useState<"posts" | "nfts" | "upload" | "create" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKeyDown); };
  }, [onClose, open]);

  useEffect(() => {
    if (!open || tab !== "posts" || posts.length) return;
    setBusy("posts");
    api.get<CommunityPostSummary[]>("/community/posts?limit=50&sort=latest")
      .then((response) => setPosts(response.data.filter((post) => Boolean(post.cover_url || post.image_urls.length))))
      .catch((error) => setNotice(apiErrorMessage(error, "Failed to load Post images.")))
      .finally(() => setBusy(null));
  }, [open, posts.length, tab]);

  useEffect(() => {
    if (!open || tab !== "nfts" || nfts.length) return;
    setBusy("nfts");
    Promise.all([
      api.get<FanNftListing[]>("/nft/me/creations"),
      api.get<MyCollection>("/nft/me"),
    ]).then(([creationsResponse, collectionResponse]) => {
      const creationItems: NftSource[] = creationsResponse.data.flatMap((item) => item.image_url ? [{ id: `creation-${item.id}`, name: item.name, description: item.description, category: item.theme, imageUrl: item.image_url, referenceUrls: [item.image_url, ...item.story_image_urls].slice(0, 6) }] : []);
      const collectibleItems: NftSource[] = collectionResponse.data.collectibles.flatMap((item) => item.image_url ? [{ id: `collectible-${item.token_type_id}`, name: item.name, description: item.description, category: item.category, imageUrl: item.image_url, referenceUrls: [item.image_url] }] : []);
      setNfts([...creationItems, ...collectibleItems].filter((item, index, all) => all.findIndex((candidate) => candidate.imageUrl === item.imageUrl) === index));
    }).catch((error) => setNotice(apiErrorMessage(error, "Failed to load NFT images.")))
      .finally(() => setBusy(null));
  }, [nfts.length, open, tab]);

  useEffect(() => { setPage(1); }, [query, tab]);

  const visibleTemplates = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return templates;
    return templates.filter((item) => `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(keyword));
  }, [query, templates]);
  const pageItems = <T,>(items: T[], pageSize = PAGE_SIZE) => items.slice((page - 1) * pageSize, page * pageSize);

  const resetCreateForm = () => {
    setSelectedPost(null);
    setName("");
    setCategory("Fan Merch");
    setDescription("");
    setPrompt("");
    setReferenceUrls([]);
    setNotice(null);
  };

  const choosePost = (post: CommunityPostSummary) => {
    setSelectedPost(post);
    setName(`${post.title.slice(0, 28)} Visual Template`);
    setCategory(post.category === "music" ? "Music" : post.category === "story" ? "Story" : "Co-creation");
    setDescription(`Visual reference from community Post "${post.title}".`);
    setPrompt(`Create an original fan-merch NFT inspired by this community story: ${post.body_preview}. Preserve the emotional color, key objects and visual rhythm from the selected references.`);
    setReferenceUrls([post.cover_url, ...post.image_urls].filter((item): item is string => Boolean(item)).slice(0, 6));
    setTab("create");
  };

  const chooseNft = (nft: NftSource) => {
    setSelectedPost(null);
    setName(`${nft.name.slice(0, 30)} Visual Template`);
    setCategory(nft.category || "NFT Collection");
    setDescription(`A reusable visual direction extracted from NFT "${nft.name}".`);
    setPrompt(`Create a new original fan-merch NFT that preserves the visual language, collectible craftsmanship and emotional atmosphere of this NFT reference: ${nft.description}`);
    setReferenceUrls(nft.referenceUrls);
    setTab("create");
  };

  const uploadReferences = async (files: FileList | null) => {
    const selected = Array.from(files || []);
    if (!selected.length) return;
    if (referenceUrls.length + selected.length > 6) { setNotice("Each template can have up to 6 reference images."); return; }
    setBusy("upload");
    setNotice(null);
    try {
      const urls = await Promise.all(selected.map((file) => uploadImage(file)));
      setReferenceUrls((current) => [...current, ...urls]);
    } catch (error) {
      setNotice(apiErrorMessage(error, "Failed to upload reference images to COS."));
    } finally {
      setBusy(null);
    }
  };

  const createTemplate = async () => {
    if (!name.trim() || !description.trim() || !prompt.trim() || (!referenceUrls.length && !selectedPost)) {
      setNotice("Please fill in the template name, description, and prompt, and add at least one reference image.");
      return;
    }
    setBusy("create");
    setNotice(null);
    try {
      const response = await api.post<NftVisualTemplate>("/nft/creations/agent/templates", {
        name: name.trim(),
        category: category.trim(),
        description: description.trim(),
        prompt: prompt.trim(),
        reference_image_urls: referenceUrls,
        source_post_id: selectedPost?.id ?? null,
        elements: [],
        forbidden: ["Logo", "Watermark", "Legible text", "Unauthorized likeness of real artists"],
      });
      onCreated(response.data);
      onSelect(response.data);
      resetCreateForm();
      onClose();
    } catch (error) {
      setNotice(apiErrorMessage(error, "Failed to save visual template."));
    } finally {
      setBusy(null);
    }
  };

  if (!open) return null;

  return (
    <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-label="Visual template library" className={styles.modal}>
        <header><div><p>VISUAL TEMPLATE VAULT</p><h2>Visual Template Library</h2></div><button type="button" onClick={onClose} aria-label="Close visual template library"><X /></button></header>
        <nav aria-label="Visual template views">
          <button type="button" className={tab === "library" ? styles.activeTab : ""} onClick={() => setTab("library")}>Template Library</button>
          <button type="button" className={tab === "posts" ? styles.activeTab : ""} onClick={() => setTab("posts")}>Choose from Posts</button>
          <button type="button" className={tab === "nfts" ? styles.activeTab : ""} onClick={() => setTab("nfts")}><Gem /> Choose from NFTs</button>
          <button type="button" className={tab === "create" ? styles.activeTab : ""} onClick={() => setTab("create")}><Plus /> New Template</button>
        </nav>
        {notice ? <div className={styles.notice}>{notice}</div> : null}

        {tab === "library" ? <div className={styles.libraryView}>
          <label className={styles.search}><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search template name, category, or description" /></label>
          <div className={styles.masonryGrid}>{pageItems(visibleTemplates).map((template) => <button key={template.id} type="button" className={`${styles.masonryCard} ${template.id === selectedId ? styles.selectedTemplate : ""}`} onClick={() => { onSelect(template); onClose(); }}>
            <span className={styles.masonryImageFrame}><MasonryImage src={template.preview_image_url} alt={template.name} /></span>
            <span className={styles.templateCopy}><strong>{template.name}</strong><small>{template.description}</small><em>{template.is_system ? "Official Template" : "My Template"} · {template.category}</em></span>
          </button>)}</div><Pager page={page} total={visibleTemplates.length} onChange={setPage} />
        </div> : null}

        {tab === "posts" ? <div className={styles.sourceView}>
          {busy === "posts" ? <div className={styles.loading}><LoaderCircle className="animate-spin" /> Loading Post images</div> : <div className={styles.masonryGrid}>{pageItems(posts, POST_PAGE_SIZE).map((post) => {
            const imageUrl = post.cover_url || post.image_urls[0];
            return <button key={post.id} type="button" className={styles.masonryCard} onClick={() => choosePost(post)}>{imageUrl ? <span className={styles.masonryImageFrame}><MasonryImage src={imageUrl} alt={post.title} /></span> : null}<span className={styles.sourceCopy}><strong>{post.title}</strong><small>{post.body_preview}</small><em>{[post.cover_url, ...post.image_urls].filter(Boolean).length} reference images</em></span></button>;
          })}</div>}<Pager page={page} total={posts.length} pageSize={POST_PAGE_SIZE} onChange={setPage} /></div> : null}

        {tab === "nfts" ? <div className={styles.sourceView}>
          {busy === "nfts" ? <div className={styles.loading}><LoaderCircle className="animate-spin" /> Loading my NFTs</div> : <div className={styles.masonryGrid}>{pageItems(nfts).map((nft) => <button key={nft.id} type="button" className={styles.masonryCard} onClick={() => chooseNft(nft)}><span className={styles.masonryImageFrame}><MasonryImage src={nft.imageUrl} alt={nft.name} /></span><span className={styles.sourceCopy}><strong>{nft.name}</strong><small>{nft.description}</small><em>{nft.referenceUrls.length} reference images · {nft.category}</em></span></button>)}</div>}
          {!busy && !nfts.length ? <div className={styles.loading}>No NFT images available right now</div> : null}<Pager page={page} total={nfts.length} onChange={setPage} />
        </div> : null}

        {tab === "create" ? <div className={styles.createView}>
          <div className={styles.formFields}>
            <label>Template Name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Purple Encore Ticket Stub" /></label>
            <label>Category<input value={category} onChange={(event) => setCategory(event.target.value)} /></label>
            <label className={styles.full}>Template Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe what kind of NFT or fan merch this template suits" /></label>
            <label className={styles.full}>Art Prompt<textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Describe the subject, composition, materials, lighting, colors, and merch form…" /></label>
          </div>
          <div className={styles.referenceArea}>
            <div className={styles.referenceHeader}><span><FileImage /> Reference Images</span></div>
            <div className={styles.references}>
              {referenceUrls.map((url, index) => <div key={`${url}-${index}`}><Image src={url} alt={`Template reference image ${index + 1}`} fill sizes="88px" className="object-cover" /><button type="button" aria-label={`Remove reference image ${index + 1}`} onClick={() => setReferenceUrls((current) => current.filter((_, itemIndex) => itemIndex !== index))}><X /></button></div>)}
              {referenceUrls.length < 6 ? <label className={styles.referenceUpload} title="Upload to COS" aria-label="Upload reference image to COS">
                {busy === "upload" ? <LoaderCircle className="animate-spin" /> : <Plus />}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={Boolean(busy)} onChange={(event) => void uploadReferences(event.target.files)} />
              </label> : null}
              {!referenceUrls.length ? <span>Click + to upload an image, or choose one from a Post or NFT first.</span> : null}
            </div>
          </div>
          <button type="button" className={styles.saveButton} disabled={Boolean(busy)} onClick={() => void createTemplate()}>{busy === "create" ? <LoaderCircle className="animate-spin" /> : <Plus />} Save and Use Template</button>
        </div> : null}
      </section>
    </div>
  );
}
