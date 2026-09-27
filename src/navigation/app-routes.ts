import type { AppIconName } from '@/components/icons/app-icons';

export const APP_NAME = 'VetCalc';

export type TabRouteId =
  | 'references'
  | 'calculators'
  | 'cprGuide'
  | 'notes'
  | 'favorites'
  | 'settings';

export type TabRoute = {
  id: TabRouteId;
  href: string;
  title: string;
  icon: AppIconName;
};

export type HeaderRouteMeta = {
  title: string;
  showBack: boolean;
};

export const TAB_ROUTES = [
  {
    id: 'references',
    href: '/references',
    title: 'Справочник',
    icon: 'referenceBook',
  },
  {
    id: 'calculators',
    href: '/calculators',
    title: 'Калькуляторы',
    icon: 'calculators',
  },
  {
    id: 'cprGuide',
    href: '/cpr-guide',
    title: 'Ассистент СЛР',
    icon: 'cprAssistant',
  },
  {
    id: 'notes',
    href: '/notes',
    title: 'Заметки',
    icon: 'notes',
  },
  {
    id: 'favorites',
    href: '/favorites',
    title: 'Избранное',
    icon: 'favorites',
  },
  {
    id: 'settings',
    href: '/settings',
    title: 'Настройки',
    icon: 'settings',
  },
] as const satisfies readonly TabRoute[];

const DETAIL_ROUTE_META = [
  {
    pattern: /^\/references\/[^/]+$/,
    title: 'Карточка справочника',
  },
  {
    pattern: /^\/calculators\/[^/]+$/,
    title: 'Калькулятор',
  },
  {
    pattern: /^\/settings\/[^/]+$/,
    title: 'Настройки',
  },
] as const;

export function getHeaderRouteMeta(pathname: string): HeaderRouteMeta {
  const tabRoute = TAB_ROUTES.find((route) => route.href === pathname);

  if (tabRoute) {
    return {
      title: tabRoute.title,
      showBack: false,
    };
  }

  const detailRoute = DETAIL_ROUTE_META.find((route) => route.pattern.test(pathname));

  if (detailRoute) {
    return {
      title: detailRoute.title,
      showBack: true,
    };
  }

  return {
    title: 'Калькуляторы',
    showBack: false,
  };
}
