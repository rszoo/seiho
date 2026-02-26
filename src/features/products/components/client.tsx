'use client';

import * as React from 'react';

import type { ActionResult } from '@/types';
import type { TagPickerProps } from '@fluentui/react-components';
import type { ProductProps, Tagging } from '../types';

import {
  Button,
  Caption1,
  Card,
  Field,
  Input,
  makeStyles,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableCellLayout,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Textarea,
  Title1,
  tokens,
} from '@fluentui/react-components';
import {
  AddRegular,
  DeleteRegular,
  EditRegular,
  SaveRegular,
} from '@fluentui/react-icons';
import { useSearchParams } from 'next/navigation';

import { Sidebar, TagPicker } from '@/components';
import { useActions } from '@/features/shared/client';
import { MENUS } from '@/lib/constants';
import {
  deleteProductAction,
  saveProductAction,
  setProductActiveAction,
} from '../actions';

type Entity = ProductProps;

const editKey = 'edit';

const useStyles = makeStyles({
  main: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    paddingBlock: tokens.spacingVerticalL,
    paddingInline: tokens.spacingHorizontalXL,
    rowGap: tokens.spacingVerticalL,
  },
});

export function ClientPage({
  // children
  initialEntities,
  allTags,
}: {
  initialEntities: Entity[];
  allTags: Tagging[];
}) {
  const searchParams = useSearchParams();
  const editId = searchParams.get(editKey);
  const options = new Map(allTags.map((item) => [String(item.id), item]));
  const editing = initialEntities.find((e) => String(e.id) === editId) ?? null;
  const actions = useActions<Entity>({
    reducer: saveProductAction,
    deleteAction: deleteProductAction,
    toggleAction: setProductActiveAction,
    editKey: editKey,
    mapDeleteConfirm: (e) => e.code,
  });
  const styles = useStyles();

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <aside>
        <Sidebar />
      </aside>
      <div style={{ flex: 1, padding: 24 }}>
        <header>
          <Title1> {MENUS.product.label} </Title1>
          <Caption1> 登録・編集・削除 </Caption1>
        </header>

        <main>
          <div className={styles.main}>
            <ClientForm
              key={editing?.id ?? 'new'}
              options={options}
              editing={editing}
              pending={actions.pending}
              state={actions.state}
              save={actions.save}
            />

            {editing && (
              <Button appearance="secondary" onClick={() => actions.edit(null)}>
                キャンセル
              </Button>
            )}
            <ClientList
              entities={initialEntities}
              editing={editing}
              toggle={actions.toggle}
              edit={actions.edit}
              remove={actions.remove}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

function ClientForm({
  options,
  editing,
  pending,
  state,
  save,
}: {
  options: Map<string, Tagging>;
  editing: Entity | null;
  pending: boolean;
  state: ActionResult;
  save: (formData: FormData) => void;
}) {
  /* O(1) Lookup */
  const [selectedOptions, setSelectedOptions] = React.useState<
    Map<string, Tagging>
  >(
    editing?.tags
      ? new Map(editing?.tags.map((item) => [String(item.id), item]))
      : new Map(),
  );

  const handleSubmit = (formData: FormData) => {
    if (editing) {
      formData.append('id', String(editing.id));
    }
    formData.delete('tagIds');
    selectedOptions.forEach((option) => {
      formData.append('tagIds', String(option.id));
    });
    save(formData);
  };

  const onOptionSelect: TagPickerProps['onOptionSelect'] = (e, data) => {
    if (data.value === 'no-options') {
      return;
    }
    setSelectedOptions(
      new Map(
        data.selectedOptions.flatMap((key) => {
          const value = options.get(key);
          return value !== undefined ? [[key, value]] : [];
        }),
      ),
    );
  };

  const fieldErrors =
    !state.success && state.type === 'invalid' ? (state.errors ?? {}) : {};

  return (
    <>
      {!state?.success && state?.type === 'unknown' && state.message && (
        <p key={state.message.split(': ')[0]}> {state.message} </p>
      )}
      <Card style={{ rowGap: tokens.spacingVerticalL }}>
        <form action={handleSubmit}>
          <Field label="コード" validationMessage={fieldErrors?.code?.[0]}>
            <Input name="code" defaultValue={editing?.code ?? ''} required />
          </Field>
          <Field label="品名" validationMessage={fieldErrors?.name?.[0]}>
            <Input name="name" defaultValue={editing?.name ?? ''} required />
          </Field>
          <Field label="タグ">
            <TagPicker
              options={options}
              selectedOptions={selectedOptions}
              renderValue={(option) => option.label ?? ''}
              renderOptionValue={(option) => option.label ?? ''}
              onOptionSelect={onOptionSelect}
            />
          </Field>
          <Field label="メモ" validationMessage={fieldErrors?.description?.[0]}>
            <Textarea name="description" defaultValue={editing?.description ?? ''} />
          </Field>
          <Field label="有効 / 無効" validationMessage={fieldErrors?.isActive?.[0]}>
            <Switch name="isActive" defaultChecked={editing?.isActive ?? true} />
          </Field>
          <Button type="submit" appearance="primary" disabled={pending} icon={editing ? <SaveRegular /> : <AddRegular />}>
            {`${editing ? '更新' : '登録'}する`}
          </Button>
        </form>
      </Card>
    </>
  );
}

function ClientList({
  entities,
  editing,
  toggle,
  edit,
  remove,
}: {
  entities: Entity[];
  editing: Entity | null;
  toggle: (entity: Entity) => Promise<void>;
  edit: (entity: Entity) => void;
  remove: (entity: Entity) => Promise<void>;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHeaderCell> コード </TableHeaderCell>
          <TableHeaderCell> 品名 </TableHeaderCell>
          <TableHeaderCell> 有効 / 無効 </TableHeaderCell>
          <TableHeaderCell> </TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entities.map((entity) => (
          <TableRow key={entity.id} appearance={editing?.id === entity.id ? 'brand' : undefined}>
            <TableCell> {entity.code} </TableCell>
            <TableCell> {entity.name} </TableCell>
            <TableCell>
              <Switch label={entity.isActive ? '✅' : '❌'} checked={entity.isActive} onChange={() => toggle(entity)} />
            </TableCell>
            <TableCell>
              <TableCellLayout>
                <Button icon={<EditRegular />} aria-label="Edit" onClick={() => edit(entity)} />
                <Button icon={<DeleteRegular />} aria-label="Remove" onClick={() => remove(entity)} />
              </TableCellLayout>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
