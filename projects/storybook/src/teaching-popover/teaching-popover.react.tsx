import {
  Button,
  TeachingPopover,
  TeachingPopoverBody,
  TeachingPopoverCarousel,
  TeachingPopoverCarouselCard,
  TeachingPopoverCarouselFooter,
  TeachingPopoverCarouselNav,
  TeachingPopoverCarouselNavButton,
  TeachingPopoverFooter,
  TeachingPopoverHeader,
  TeachingPopoverSurface,
  TeachingPopoverTitle,
  TeachingPopoverTrigger,
} from '@fluentui/react-components';

export interface ReactTeachingPopoverPlaygroundProps {
  appearance: 'normal' | 'brand';
  mediaLength: 'short' | 'medium' | 'tall';
  footerLayout: 'horizontal' | 'vertical';
  withArrow: boolean;
}

export function ReactTeachingPopoverPlayground({
  appearance,
  mediaLength,
  footerLayout,
  withArrow,
}: ReactTeachingPopoverPlaygroundProps) {
  return (
    <TeachingPopover
      appearance={appearance === 'brand' ? 'brand' : undefined}
      withArrow={withArrow}
      positioning="below-start"
    >
      <TeachingPopoverTrigger>
        <Button>Open TeachingPopover</Button>
      </TeachingPopoverTrigger>
      <TeachingPopoverSurface>
        <TeachingPopoverHeader>Tips</TeachingPopoverHeader>
        <TeachingPopoverTitle>Organize your workspace</TeachingPopoverTitle>
        <TeachingPopoverBody
          mediaLength={mediaLength}
          media={
            <div
              style={{
                width: '100%',
                height: '100%',
                background: 'var(--colorBrandBackground2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
              }}
            >
              Media ({mediaLength})
            </div>
          }
        >
          Use shortcuts and tags to reach your most important items faster.
        </TeachingPopoverBody>
        <TeachingPopoverFooter
          footerLayout={footerLayout}
          primary="Got it"
          secondary="Learn more"
        />
      </TeachingPopoverSurface>
    </TeachingPopover>
  );
}

export function ReactTeachingPopoverMatrix() {
  return (
    <div className="sb-stack">
      <div className="sb-section">
        <span className="sb-section-label">Single-step (Brand)</span>
        <TeachingPopover appearance="brand" positioning="below-start">
          <TeachingPopoverTrigger>
            <Button appearance="primary">Brand Tip</Button>
          </TeachingPopoverTrigger>
          <TeachingPopoverSurface>
            <TeachingPopoverHeader>Spotlight</TeachingPopoverHeader>
            <TeachingPopoverTitle>Brand appearance</TeachingPopoverTitle>
            <TeachingPopoverBody>Highlight new capabilities with brand colors.</TeachingPopoverBody>
            <TeachingPopoverFooter primary="Got it" />
          </TeachingPopoverSurface>
        </TeachingPopover>
      </div>

      <div className="sb-section">
        <span className="sb-section-label">Multi-step Carousel</span>
        <TeachingPopover positioning="below-start">
          <TeachingPopoverTrigger>
            <Button>Start Tour</Button>
          </TeachingPopoverTrigger>
          <TeachingPopoverSurface>
            <TeachingPopoverHeader>Walkthrough</TeachingPopoverHeader>
            <TeachingPopoverCarousel defaultValue="1">
              <TeachingPopoverCarouselCard value="1">
                <TeachingPopoverTitle>Step 1</TeachingPopoverTitle>
                <TeachingPopoverBody>First step instructions.</TeachingPopoverBody>
              </TeachingPopoverCarouselCard>
              <TeachingPopoverCarouselCard value="2">
                <TeachingPopoverTitle>Step 2</TeachingPopoverTitle>
                <TeachingPopoverBody>Second step instructions.</TeachingPopoverBody>
              </TeachingPopoverCarouselCard>
              <TeachingPopoverCarouselFooter
                initialStepText="Close"
                finalStepText="Finish"
                previous="Previous"
                next="Next"
              >
                <TeachingPopoverCarouselNav>
                  {(index) => <TeachingPopoverCarouselNavButton aria-label={`Step ${index + 1}`} />}
                </TeachingPopoverCarouselNav>
              </TeachingPopoverCarouselFooter>
            </TeachingPopoverCarousel>
          </TeachingPopoverSurface>
        </TeachingPopover>
      </div>
    </div>
  );
}
