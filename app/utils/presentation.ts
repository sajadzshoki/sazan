import type { PortfolioCategoryKey, PortfolioMedia } from '~/data/projects';

export type DeviceType = 'laptop' | 'tablet' | 'phone';

export const previewDevicesFor = (category: PortfolioCategoryKey): DeviceType[] => {
  if (category === 'mobileApps') {
    return ['phone'];
  }

  if (category === 'adminPanels' || category === 'backendSystems') {
    return ['laptop', 'tablet'];
  }

  return ['laptop', 'tablet', 'phone'];
};

export const screenshotFor = (media: PortfolioMedia | undefined, device: DeviceType) => {
  if (!media) {
    return undefined;
  }

  if (device === 'laptop') {
    return media.desktop || media.tablet || media.mobile;
  }

  if (device === 'tablet') {
    return media.tablet || media.desktop || media.mobile;
  }

  // Phone frames and compact viewports must prefer the dedicated mobile shot.
  return media.mobile || media.tablet || media.desktop;
};
