import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import Button from "../Button";
import { createTag, fetchTags } from "../../Store/reducers/tags";
import type { AppDispatch, RootReducer } from "../../Store";
import {
  TagChipButton,
  TagChipsRow,
  TagPickerWrapper,
  TagQuickAddRow,
} from "./styles";

interface TagPickerProps {
  selectedTagIds: string[];
  onChange: (tagIds: string[]) => void;
  disabled?: boolean;
  allowQuickAdd?: boolean;
  label?: string;
}

const TagPicker = ({
  selectedTagIds,
  onChange,
  disabled = false,
  allowQuickAdd = true,
  label = "Tags (opcional)",
}: TagPickerProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { items: tags, status: tagsStatus } = useSelector(
    (state: RootReducer) => state.tags,
  );
  const [newTagName, setNewTagName] = useState("");

  useEffect(() => {
    if (tagsStatus === "idle") {
      dispatch(fetchTags());
    }
  }, [dispatch, tagsStatus]);

  const toggleTag = (tagId: string) => {
    if (disabled) return;
    const next = selectedTagIds.includes(tagId)
      ? selectedTagIds.filter((id) => id !== tagId)
      : [...selectedTagIds, tagId];
    onChange(next);
  };

  const handleQuickAdd = async () => {
    const clean = newTagName.trim();
    if (!clean || disabled) return;
    const res = await dispatch(createTag({ name: clean }));
    if (createTag.fulfilled.match(res)) {
      if (!selectedTagIds.includes(res.payload.id)) {
        onChange([...selectedTagIds, res.payload.id]);
      }
      setNewTagName("");
    }
  };

  if (!allowQuickAdd && tags.length === 0) {
    return null;
  }

  return (
    <TagPickerWrapper>
      <label>{label}</label>
      {tags.length > 0 && (
        <TagChipsRow>
          {tags.map((tag) => (
            <TagChipButton
              key={tag.id}
              type="button"
              disabled={disabled}
              $selected={selectedTagIds.includes(tag.id)}
              onClick={() => toggleTag(tag.id)}
            >
              #{tag.name}
            </TagChipButton>
          ))}
        </TagChipsRow>
      )}
      {allowQuickAdd && !disabled && (
        <TagQuickAddRow>
          <input
            type="text"
            placeholder="Nova tag..."
            aria-label="Nova tag"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
          />
          <Button
            type="button"
            variant="secondary"
            padding="small"
            aria-label="Adicionar nova tag"
            title="Adicionar nova tag"
            onClick={handleQuickAdd}
          >
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
          </Button>
        </TagQuickAddRow>
      )}
    </TagPickerWrapper>
  );
};

export default TagPicker;
