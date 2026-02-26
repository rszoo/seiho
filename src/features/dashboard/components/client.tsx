'use client';

import type { JSXElement } from '@fluentui/react-components';

import {
  Button,
  Caption1,
  Card,
  CardFooter,
  CardHeader,
  makeStyles,
  Subtitle2,
  Title1,
  tokens,
} from '@fluentui/react-components';
import {
  BracesRegular,
  DoorTagRegular,
  OpenRegular,
  TagRegular,
} from '@fluentui/react-icons';
import Link from 'next/link';

import { Sidebar } from '@/components';
import { MENUS } from '@/lib/constants';

const menuItems = [
  { ...MENUS.product, icon: <TagRegular />, desc: '商材の追加・整理' },
  { ...MENUS.productApi, icon: <BracesRegular />, desc: '商材問合せ API' },
  { ...MENUS.tag, icon: <DoorTagRegular />, desc: 'タグの追加・整理' },
  { ...MENUS.tagApi, icon: <BracesRegular />, desc: 'タグ問合せ API' },
  { ...MENUS.categoryApi, icon: <BracesRegular />, desc: 'カテゴリ問合せ API' },
];

const useStyles = makeStyles({
  grid: {
    display: 'grid',
    paddingBlock: tokens.spacingVerticalL,
    paddingInline: tokens.spacingHorizontalXL,
    gap: tokens.spacingVerticalL,

    gridTemplateColumns: 'repeat(auto-fit, 360px)',
    justifyContent: 'start',
    // 📱 モバイル
    '@media (max-width: 600px)': {
      gridTemplateColumns: '1fr',
      justifyContent: 'center',
    },
  },
  card: {
    width: '360px',
    maxWidth: '100%',
    // 📱 モバイル
    '@media (max-width: 600px)': {
      width: '100%',
    },
  },
});

export function ClientPage() {
  const styles = useStyles();

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <aside>
        <Sidebar />
      </aside>
      <div style={{ flex: 1, padding: 24 }}>
        <header>
          <Title1> ダッシュボード </Title1>
          <Caption1> 各機能へのショートカット </Caption1>
        </header>

        <main>
          <div className={styles.grid}>
            {menuItems.map((item) => (
              <Card_ key={item.href} {...item} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

function Card_({
  icon,
  label,
  desc,
  href,
}: {
  icon: JSXElement;
  label: string;
  desc: string;
  href: string;
}) {
  const styles = useStyles();

  return (
    <Card appearance="filled" className={styles.card}>
      <CardHeader
        image={icon}
        header={<Subtitle2> {label} </Subtitle2>}
        description={<Caption1> {desc} </Caption1>}
      />
      <CardFooter
        action={
          <Link href={href} style={{ textDecoration: 'none' }}>
            <Button appearance="subtle" icon={<OpenRegular />} />
          </Link>
        }
      />
    </Card>
  );
}
