import { useEffect } from "react";

interface SeoHeadProps {
  title: string;
  description: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
}

/**
 * Sets document <head> meta tags for SEO and social sharing.
 * Call once per page component.
 */
const SeoHead = ({ title, description, ogImage, ogUrl, ogType = "website" }: SeoHeadProps) => {
  useEffect(() => {
    document.title = title;

    const setMeta = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", property);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    const setNameMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setNameMeta("description", description);
    setMeta("og:title", title);
    setMeta("og:description", description);
    setMeta("og:type", ogType);
    if (ogImage) setMeta("og:image", ogImage);
    if (ogUrl) setMeta("og:url", ogUrl);

    // Twitter card
    setNameMeta("twitter:card", ogImage ? "summary_large_image" : "summary");
    setNameMeta("twitter:title", title);
    setNameMeta("twitter:description", description);
    if (ogImage) setNameMeta("twitter:image", ogImage);
  }, [title, description, ogImage, ogUrl, ogType]);

  return null;
};

export default SeoHead;
