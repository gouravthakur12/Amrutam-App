import { create } from 'zustand';

type Flags = {
  enableBookingQueue: boolean;
  enableWishlist: boolean;
  enableOfflineCart: boolean;
  enableAttachmentPreview: boolean;
};

type FeatureFlagStore = {
  flags: Flags;
  setFlag: <K extends keyof Flags>(key: K, value: boolean) => void;
};

const defaultFlags: Flags = {
  enableBookingQueue: true,
  enableWishlist: true,
  enableOfflineCart: true,
  enableAttachmentPreview: true,
};

export const useFeatureFlags = create<FeatureFlagStore>()((set) => ({
  flags: defaultFlags,
  setFlag: (key, value) =>
    set((state) => ({ flags: { ...state.flags, [key]: value } })),
}));
