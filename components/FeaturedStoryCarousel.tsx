"use client";

import { Container } from "@/components/f1kit";
import { getTags } from "@/lib/tags";
import type { OwnPost } from "@/lib/own-posts";
import { Carousel, type CarouselItem } from "@/components/reactbits/Carousel";

export default function FeaturedStoryCarousel({ posts }: { posts: OwnPost[] }) {
  const list = posts.slice(0, 6);
  if (list.length === 0) return null;

  const items: CarouselItem[] = list.map((post, i) => {
    const { category, tags } = getTags(post.title, post.excerpt);
    return {
      id: post.id,
      href: `/stories/${post.id}`,
      title: post.title,
      excerpt: post.excerpt,
      image: post.image || `/images/f1-${(i % 20) + 1}.jpg`,
      category,
      tags,
      author: post.author.name,
      readTime: post.readTime,
    };
  });

  return (
    <section aria-label="Featured stories">
      <Container className="py-10 md:py-14">
        <Carousel
          items={items}
          orbit={150}
          depth={65}
          corner={16}
          float={40}
          sink={0}
          settle={75}
          autoplay
          interval={4600}
          ariaLabel="Featured stories"
        />
      </Container>
    </section>
  );
}
