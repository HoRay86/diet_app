import React, { useState, useEffect } from 'react';

export default function PhotoGrid({ photos = [] }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  if (!photos || photos.length === 0) return null;

  const openLightbox = (index) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const navigateLightbox = (direction) => {
    if (lightboxIndex === null) return;
    
    if (direction === 'prev') {
      setLightboxIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
    } else {
      setLightboxIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
    }
  };

  React.useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden'; // 防止背景滚动
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [lightboxIndex, photos.length]);

  const renderPhotoGrid = () => {
    const count = photos.length;

    if (count === 1) {
      // 1张：占据 almost 1/2
      return (
        <div className="photo-grid photo-grid--1">
          <img 
            src={photos[0]} 
            alt="Photo 1" 
            onClick={() => openLightbox(0)}
          />
        </div>
      );
    }

    if (count === 2) {
      // 2张：各占 1/2
      return (
        <div className="photo-grid photo-grid--2">
          <img 
            src={photos[0]} 
            alt="Photo 1" 
            onClick={() => openLightbox(0)}
          />
          <img 
            src={photos[1]} 
            alt="Photo 2" 
            onClick={() => openLightbox(1)}
          />
        </div>
      );
    }

    if (count === 3) {
      // 3张：左边大（2/3），右边上下各一张（1/3）
      return (
        <div className="photo-grid photo-grid--3">
          <div className="col-big">
            <img 
              src={photos[0]} 
              alt="Photo 1" 
              onClick={() => openLightbox(0)}
            />
          </div>
          <div className="col-small">
            <img 
              src={photos[1]} 
              alt="Photo 2" 
              onClick={() => openLightbox(1)}
            />
            <img 
              src={photos[2]} 
              alt="Photo 3" 
              onClick={() => openLightbox(2)}
            />
          </div>
        </div>
      );
    }

    if (count === 4) {
      // 4张：各 1/4（2x2）
      return (
        <div className="photo-grid photo-grid--4">
          {photos.map((photo, idx) => (
            <img 
              key={idx}
              src={photo} 
              alt={`Photo ${idx + 1}`} 
              onClick={() => openLightbox(idx)}
            />
          ))}
        </div>
      );
    }

    if (count === 5) {
      // 5张：上二下三
      return (
        <div className="photo-grid photo-grid--5">
          <div className="row-top">
            <img 
              src={photos[0]} 
              alt="Photo 1" 
              onClick={() => openLightbox(0)}
            />
            <img 
              src={photos[1]} 
              alt="Photo 2" 
              onClick={() => openLightbox(1)}
            />
          </div>
          <div className="row-bottom">
            <img 
              src={photos[2]} 
              alt="Photo 3" 
              onClick={() => openLightbox(2)}
            />
            <img 
              src={photos[3]} 
              alt="Photo 4" 
              onClick={() => openLightbox(3)}
            />
            <img 
              src={photos[4]} 
              alt="Photo 5" 
              onClick={() => openLightbox(4)}
            />
          </div>
        </div>
      );
    }

    // 超过5张：上二下N可滑动
    return (
      <div className="photo-grid photo-grid--5plus">
        <div className="row-top">
          <img 
            src={photos[0]} 
            alt="Photo 1" 
            onClick={() => openLightbox(0)}
          />
          <img 
            src={photos[1]} 
            alt="Photo 2" 
            onClick={() => openLightbox(1)}
          />
        </div>
        <div className="row-scroll">
          <div className="row-scroll-inner">
            {photos.slice(2).map((photo, idx) => (
              <img 
                key={idx + 2}
                src={photo} 
                alt={`Photo ${idx + 3}`} 
                onClick={() => openLightbox(idx + 2)}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="feed-photos">
        {renderPhotoGrid()}
      </div>

      {/* 全屏浏览 Lightbox */}
      {lightboxIndex !== null && (
        <div className="photo-lightbox" onClick={closeLightbox}>
          <button 
            className="photo-lightbox-close"
            onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
          >
            ✕
          </button>
          <button 
            className="photo-lightbox-prev"
            onClick={(e) => { e.stopPropagation(); navigateLightbox('prev'); }}
          >
            ‹
          </button>
          <button 
            className="photo-lightbox-next"
            onClick={(e) => { e.stopPropagation(); navigateLightbox('next'); }}
          >
            ›
          </button>
          <div className="photo-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img 
              src={photos[lightboxIndex]} 
              alt={`Photo ${lightboxIndex + 1}`}
            />
            <div className="photo-lightbox-counter">
              {lightboxIndex + 1} / {photos.length}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

