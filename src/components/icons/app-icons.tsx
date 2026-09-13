import Svg, { G, Path, Rect, type SvgProps } from 'react-native-svg';

export type AppIconName =
  | 'referenceBook'
  | 'calculators'
  | 'notes'
  | 'favorites'
  | 'settings'
  | 'cprAssistant';

export type AppIconProps = SvgProps & {
  name: AppIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

type IconProps = Omit<AppIconProps, 'name'>;

function ReferenceBookIcon({ size = 24, color = '#000000', strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M4.75 5.25h2.4A4.85 4.85 0 0 1 12 10.1v8.65a5.85 5.85 0 0 0-4.35-1.95h-2.9A1.75 1.75 0 0 1 3 15.05V7a1.75 1.75 0 0 1 1.75-1.75Z" />
        <Path d="M19.25 5.25h-2.4A4.85 4.85 0 0 0 12 10.1v8.65a5.85 5.85 0 0 1 4.35-1.95h2.9A1.75 1.75 0 0 0 21 15.05V7a1.75 1.75 0 0 0-1.75-1.75Z" />
        <Path d="M12 10.1v8.65" />
      </G>
    </Svg>
  );
}

function CalculatorsIcon({ size = 24, color = '#000000', strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <Rect x="5.25" y="3.25" width="13.5" height="17.5" rx="2.5" />
        <Path d="M8.25 7.25h7.5" />
        <Path d="M8.5 11.25h.01" />
        <Path d="M12 11.25h.01" />
        <Path d="M15.5 11.25h.01" />
        <Path d="M8.5 14.5h.01" />
        <Path d="M12 14.5h.01" />
        <Path d="M15.5 14.5h.01" />
        <Path d="M8.5 17.75h.01" />
        <Path d="M12 17.75h3.5" />
      </G>
    </Svg>
  );
}

function NotesIcon({ size = 24, color = '#000000', strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M6.5 3.75h8.25L18 7v11.25a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V5.75a2 2 0 0 1 2-2Z" />
        <Path d="M14.5 3.75V7.2H18" />
        <Path d="M8 11h8" />
        <Path d="M8 14.25h8" />
        <Path d="M8 17.5h5.25" />
      </G>
    </Svg>
  );
}

function FavoritesIcon({ size = 24, color = '#000000', strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <Path d="m12 3.75 2.5 5.05 5.58.81-4.04 3.93.95 5.56L12 16.48 7.01 19.1l.95-5.56-4.04-3.93 5.58-.81L12 3.75Z" />
      </G>
    </Svg>
  );
}

function SettingsIcon({ size = 24, color = '#000000', strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M12 8.75a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5Z" />
        <Path d="M18.1 12.95c.1-.32.15-.64.15-.95s-.05-.63-.15-.95l1.75-1.35-1.75-3.03-2.08.85a6.62 6.62 0 0 0-1.65-.95L14.08 4h-4.16l-.29 2.57c-.59.23-1.14.55-1.65.95L5.9 6.67 4.15 9.7l1.75 1.35c-.1.32-.15.64-.15.95s.05.63.15.95L4.15 14.3l1.75 3.03 2.08-.85c.51.4 1.06.72 1.65.95l.29 2.57h4.16l.29-2.57c.59-.23 1.14-.55 1.65-.95l2.08.85 1.75-3.03-1.75-1.35Z" />
      </G>
    </Svg>
  );
}

function CprAssistantIcon({ size = 24, color = '#000000', strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M12 20.25s-7.25-4.25-9.05-9.05C1.78 8.08 3.7 5.25 6.65 5.25c1.62 0 3.1.84 3.95 2.18.66 1.03 2.14 1.03 2.8 0 .85-1.34 2.33-2.18 3.95-2.18 2.95 0 4.87 2.83 3.7 5.95C19.25 16 12 20.25 12 20.25Z" />
        <Path d="M4.25 12.2h3.05l1.18-2.3 2.05 5 1.55-3.18h2.22l1.1-1.82 1.32 2.3h3.03" />
      </G>
    </Svg>
  );
}

const appIcons = {
  referenceBook: ReferenceBookIcon,
  calculators: CalculatorsIcon,
  notes: NotesIcon,
  favorites: FavoritesIcon,
  settings: SettingsIcon,
  cprAssistant: CprAssistantIcon,
} as const;

export function AppIcon({ name, ...props }: AppIconProps) {
  const Icon = appIcons[name];

  return <Icon {...props} />;
}
