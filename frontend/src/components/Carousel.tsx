// src/components/Carousel.tsx
import React, { useEffect, useRef, useState } from 'react';
import '../style/carousel.css';
import { GetPromos } from '../../wailsjs/go/backend/App';

interface Promo {
  id: number;
  title: string;
  cover: string; 
  description: string;
}

const Carousel: React.FC = () => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    GetPromos()
      .then((data: Promo[]) => {
        console.log('✅ Data promos dari backend:', data);
        setPromos(data);
        setLoading(false);
      })
      .catch((err: any) => {
        console.error('❌ Gagal load promos:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const scrollAmount = 320;
    const interval = setInterval(() => {
      if (!carousel) return;
      const direction = Math.random() < 0.7 ? 1 : -1;
      let nextScroll = carousel.scrollLeft + direction * scrollAmount;

      nextScroll = Math.max(
        0,
        Math.min(nextScroll, carousel.scrollWidth - carousel.clientWidth)
      );

      carousel.scrollTo({
        left: nextScroll,
        behavior: 'smooth',
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="carousel-wrapper">
      {loading && <p className="loading">Loading promos…</p>}
      {!loading && promos.length === 0 && (
        <p className="no-album">Belum ada promo</p>
      )}

      <div className="carousel" ref={carouselRef}>
        {promos.map((item) => (
          <div className="carousel-slide" key={item.id}>
            <img
              src={`${item.cover}`}
              alt={item.title}
              className="carousel-cover"
              onError={(e) =>
                (e.currentTarget.src = '/images/fallback.jpg') // fallback jika gambar error
              }
            />
            <div className="carousel-overlay">
              <h3 className="carousel-title">{item.title}</h3>
              <p className="carousel-desc">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Carousel;
