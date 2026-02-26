'use client';

import type { AvatarProps, TagPickerProps } from '@fluentui/react-components';

import {
  Avatar as _Avatar,
  TagPicker as _TagPicker,
  Tag,
  TagPickerControl,
  TagPickerGroup,
  TagPickerInput,
  TagPickerList,
  TagPickerOption,
} from '@fluentui/react-components';
import { SystemRegular } from '@fluentui/react-icons';

export function Avatar(props: AvatarProps) {
  return (
    <_Avatar aria-hidden color="colorful" icon={<SystemRegular />} {...props} />
  );
}

export function TagPicker<T>({
  options = new Map(),
  selectedOptions = new Map(),
  onOptionSelect,
  renderValue,
  renderOptionValue,
  ...props
}: Omit<TagPickerProps, 'children' | 'selectedOptions'> & {
  options: Map<string, T>;
  selectedOptions: Map<string, T>;
  renderValue?: (option: T) => string;
  renderOptionValue?: (option: T) => string;
}) {
  const _selectedOptions: TagPickerProps['selectedOptions'] =
    // Array.from(map.keys())
    [...selectedOptions.keys()];

  return (
    <_TagPicker
      {...props}
      onOptionSelect={onOptionSelect}
      selectedOptions={_selectedOptions}
    >
      <TagPickerControl>
        <TagPickerGroup aria-label="Selected Tags">
          {Array.from(selectedOptions, ([k, v]) => (
            <Tag
              key={k}
              shape="rounded"
              media={<Avatar idForColor={k} />}
              value={k}
            >
              {renderValue ? renderValue(v) : k}
            </Tag>
          ))}
        </TagPickerGroup>
        <TagPickerInput aria-label="Select Tags" />
      </TagPickerControl>
      <TagPickerList>
        {options.size !== selectedOptions.size ? (
          Array.from(options).flatMap(([k, v]) =>
            !selectedOptions.has(k)
              ? [
                  <TagPickerOption
                    key={k}
                    media={<Avatar shape="square" idForColor={k} />}
                    value={k}
                  >
                    {renderOptionValue ? renderOptionValue(v) : k}
                  </TagPickerOption>,
                ]
              : [],
          )
        ) : (
          <TagPickerOption value="no-options">
            No options available
          </TagPickerOption>
        )}
      </TagPickerList>
    </_TagPicker>
  );
}
