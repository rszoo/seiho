'use client';

import type { ActionResult } from '@/types';
import type { TagProps } from '../types';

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

import { Sidebar } from '@/components';
import { useActions } from '@/features/shared/client';
import { MENUS } from '@/lib/constants';
import { deleteTagAction, saveTagAction, setTagActiveAction } from '../actions';

type Entity = TagProps;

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
}: {
  initialEntities: Entity[];
}) {
  const searchParams = useSearchParams();
  const editId = searchParams.get(editKey);
  const editing = initialEntities.find((e) => String(e.id) === editId) ?? null;
  const actions = useActions<Entity>({
    reducer: saveTagAction,
    deleteAction: deleteTagAction,
    toggleAction: setTagActiveAction,
    editKey: editKey,
    mapDeleteConfirm: (e) => e.label,
  });
  const styles = useStyles();

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <aside>
        <Sidebar />
      </aside>
      <div style={{ flex: 1, padding: 24 }}>
        <header>
          <Title1> {MENUS.tag.label} </Title1>
          <Caption1> 登録・編集・削除 </Caption1>
        </header>

        <main>
          <div className={styles.main}>
            <ClientForm
              key={editing?.id ?? 'new'}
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
  editing,
  pending,
  state,
  save,
}: {
  editing: Entity | null;
  pending: boolean;
  state: ActionResult;
  save: (formData: FormData) => void;
}) {
  const handleSubmit = (formData: FormData) => {
    if (editing) {
      formData.append('id', String(editing.id));
    }
    save(formData);
  };

  const fieldErrors =
    !state?.success && state?.type === 'invalid' ? (state.errors ?? {}) : {};

  return (
    <>
      {!state?.success && state?.type === 'unknown' && state.message && (
        <p key={state.message.split(': ')[0]}> {state.message} </p>
      )}
      <Card>
        <form action={handleSubmit}>
          <Field label="ラベル" validationMessage={fieldErrors?.label?.[0]}>
            <Input name="label" defaultValue={editing?.label ?? ''} required />
          </Field>
          <Field label="メモ" validationMessage={fieldErrors?.description?.[0]}>
            <Textarea name="description" defaultValue={editing?.description ?? ''} />
          </Field>
          <Field label="フィルターランク" validationMessage={fieldErrors?.filterRank?.[0]}>
            <Input name="filterRank" type="number" defaultValue={String(editing?.filterRank ?? '')} min={0} />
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
          <TableHeaderCell> ラベル </TableHeaderCell>
          <TableHeaderCell> フィルターランク </TableHeaderCell>
          <TableHeaderCell> 有効 / 無効 </TableHeaderCell>
          <TableHeaderCell> </TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entities.map((entity) => (
          <TableRow key={entity.id} appearance={editing?.id === entity.id ? 'brand' : undefined}>
            <TableCell> {entity.label} </TableCell>
            <TableCell> {entity.filterRank} </TableCell>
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
