'use client';

import * as React from 'react';

import type { NavItemProps } from '@fluentui/react-components';

import {
  Hamburger,
  makeStyles,
  mergeClasses,
  NavDivider,
  NavDrawer,
  NavDrawerBody,
  NavDrawerHeader,
  NavItem,
  NavSectionHeader,
  navSectionHeaderClassNames,
  useRestoreFocusTarget,
} from '@fluentui/react-components';
import {
  BoardRegular,
  BracesRegular,
  DoorTagRegular,
  iconClassName,
  TagRegular,
} from '@fluentui/react-icons';

import { LABELS, MENUS } from '@/lib/constants';

type MenuItem = Pick<NavItemProps, 'href' | 'value' | 'icon'> & {
  label: string;
};

const menuItems: MenuItem[] = [
  { ...MENUS.home, value: 'home', icon: <BoardRegular /> },
  { ...MENUS.product, value: 'products', icon: <TagRegular /> },
  { ...MENUS.productApi, value: 'products-api', icon: <BracesRegular /> },
  { ...MENUS.tag, value: 'tags', icon: <DoorTagRegular /> },
  { ...MENUS.tagApi, value: 'tags-api', icon: <BracesRegular /> },
  { ...MENUS.categoryApi, value: 'categories-api', icon: <BracesRegular /> },
];

const useStyles = makeStyles({
  drawer: {
    height: '100%',
    transition: 'width 200ms ease',
    overflow: 'hidden',
  },
  expanded: {
    width: '240px',
    [`& .${iconClassName}`]: {
      fontSize: '24px',
    },
  },
  collapsed: {
    width: '56px',
    [`& .${navSectionHeaderClassNames.root}`]: {
      display: 'none',
    },
  },
});

export function Sidebar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const restoreFocusTargetAttributes = useRestoreFocusTarget();
  const styles = useStyles();

  return (
    <NavDrawer
      open
      type="inline"
      className={mergeClasses(
        styles.drawer,
        isOpen ? styles.expanded : styles.collapsed,
      )}
    >
      <NavDrawerHeader>
        <Hamburger
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? 'メニューを閉じる' : 'メニューを開く'}
          aria-expanded={isOpen}
          {...restoreFocusTargetAttributes}
        />
      </NavDrawerHeader>

      <NavDrawerBody>
        <NavItem {...menuItems[0]}> {isOpen && menuItems[0].label} </NavItem>

        <NavDivider />

        <NavSectionHeader> {LABELS.product} </NavSectionHeader>
        <NavItem {...menuItems[1]}> {isOpen && menuItems[1].label} </NavItem>
        <NavItem {...menuItems[2]}> {isOpen && menuItems[2].label} </NavItem>

        <NavSectionHeader> {LABELS.tag} </NavSectionHeader>
        <NavItem {...menuItems[3]}> {isOpen && menuItems[3].label} </NavItem>
        <NavItem {...menuItems[4]}> {isOpen && menuItems[4].label} </NavItem>
        <NavItem {...menuItems[5]}> {isOpen && menuItems[5].label} </NavItem>
      </NavDrawerBody>
    </NavDrawer>
  );
}
