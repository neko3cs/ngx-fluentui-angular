import {
  Carousel,
  CarouselAutoplayButton,
  CarouselButton,
  CarouselCard,
  CarouselNav,
  CarouselNavButton,
  CarouselNavContainer,
  CarouselSlider,
  CarouselViewport,
} from '@fluentui/react-components';
import { CAROUSEL_SLIDES } from './carousel-options';

export interface ReactCarouselPlaygroundProps {
  appearance: 'flat' | 'elevated';
  layout: 'inline' | 'inline-wide' | 'overlay' | 'overlay-wide' | 'overlay-expanded';
  navAppearance: 'default' | 'brand';
  circular: boolean;
  draggable: boolean;
}

export function ReactCarouselPlayground({
  appearance,
  layout,
  navAppearance,
  circular,
  draggable,
}: ReactCarouselPlaygroundProps) {
  return (
    <Carousel appearance={appearance} circular={circular} draggable={draggable}>
      <CarouselViewport>
        <CarouselSlider>
          {CAROUSEL_SLIDES.map((slide) => (
            <CarouselCard key={slide.id}>
              <div
                style={{
                  background: slide.background,
                  padding: '48px 24px',
                  textAlign: 'center',
                  borderRadius: '8px',
                  fontWeight: 600,
                }}
              >
                {slide.label}
              </div>
            </CarouselCard>
          ))}
        </CarouselSlider>
      </CarouselViewport>
      <CarouselNavContainer
        layout={layout}
        autoplay={{ 'aria-label': 'Enable autoplay' }}
        next={{ 'aria-label': 'Next slide' }}
        prev={{ 'aria-label': 'Previous slide' }}
      >
        <CarouselNav appearance={navAppearance === 'brand' ? 'brand' : undefined}>
          {(index) => <CarouselNavButton aria-label={`Slide ${index + 1}`} />}
        </CarouselNav>
      </CarouselNavContainer>
    </Carousel>
  );
}

export function ReactCarouselMatrix() {
  return (
    <div className="sb-stack">
      <div className="sb-section">
        <span className="sb-section-label">Inline + Brand Nav</span>
        <Carousel circular>
          <CarouselViewport>
            <CarouselSlider>
              {CAROUSEL_SLIDES.map((slide) => (
                <CarouselCard key={slide.id}>
                  <div
                    style={{
                      background: slide.background,
                      padding: '32px 16px',
                      textAlign: 'center',
                      borderRadius: '8px',
                    }}
                  >
                    {slide.label}
                  </div>
                </CarouselCard>
              ))}
            </CarouselSlider>
          </CarouselViewport>
          <CarouselNavContainer layout="inline">
            <CarouselAutoplayButton aria-label="Enable autoplay" />
            <CarouselButton navType="prev" aria-label="Previous slide" />
            <CarouselNav appearance="brand">
              {(index) => <CarouselNavButton aria-label={`Slide ${index + 1}`} />}
            </CarouselNav>
            <CarouselButton navType="next" aria-label="Next slide" />
          </CarouselNavContainer>
        </Carousel>
      </div>

      <div className="sb-section">
        <span className="sb-section-label">Overlay Expanded</span>
        <Carousel circular>
          <CarouselViewport>
            <CarouselSlider>
              {CAROUSEL_SLIDES.map((slide) => (
                <CarouselCard key={slide.id}>
                  <div
                    style={{
                      background: slide.background,
                      padding: '56px 40px',
                      textAlign: 'center',
                      borderRadius: '8px',
                    }}
                  >
                    {slide.label}
                  </div>
                </CarouselCard>
              ))}
            </CarouselSlider>
          </CarouselViewport>
          <CarouselNavContainer
            layout="overlay-expanded"
            next={{ 'aria-label': 'Next slide' }}
            prev={{ 'aria-label': 'Previous slide' }}
          >
            <CarouselNav>
              {(index) => <CarouselNavButton aria-label={`Slide ${index + 1}`} />}
            </CarouselNav>
          </CarouselNavContainer>
        </Carousel>
      </div>
    </div>
  );
}
