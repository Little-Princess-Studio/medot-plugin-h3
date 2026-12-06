<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAssetCanvasStore } from '@core/store/useAssetCanvasStore';
import { useLocalModelSettingsStore } from '@core/store/useLocalModelSettingsStore';

const props = defineProps<{ nodeId: string; running: boolean }>();
const canvas = useAssetCanvasStore();
const models = useLocalModelSettingsStore();
const { t } = useI18n();
const recipe = computed(() => canvas.getNode(props.nodeId)?.generation);
const precision = computed(() => recipe.value?.referenceMode === 'templateAppearance' ? recipe.value.h3Quantization ?? 'auto' : 'auto');
const effective = computed(() => models.settings?.defaults.find((entry) => entry.family === 'h3')?.effective);
onMounted(() => { void models.load(); });
function change(event: Event): void {
  if (!(event.target instanceof HTMLSelectElement) || recipe.value?.referenceMode !== 'templateAppearance') return;
  const { h3Quantization: _precision, ...value } = recipe.value;
  if (event.target.value === 'auto') canvas.setGenerationRecipe(props.nodeId, value);
  else if (event.target.value === 'int8' || event.target.value === 'int4') {
    canvas.setGenerationRecipe(props.nodeId, { ...value, h3Quantization: event.target.value as 'int8' | 'int4' });
  }
}
</script>

<template>
  <label>
    {{ t('assetCanvas.walking.h3Quantization') }}
    <select
      data-testid="generation-h3-quantization"
      :value="precision"
      :disabled="running"
      @change="change"
    >
      <option value="auto">{{ t('app.localModels.auto') }}{{ effective ? ` · ${effective.toUpperCase()}` : '' }}</option>
      <option value="int8">INT8</option>
      <option value="int4">INT4</option>
    </select>
  </label>
  <p data-testid="generation-h3-hint">
    {{ t('assetCanvas.walking.h3PipelineHint') }}
  </p>
</template>

<style scoped>
label { display: grid; gap: 6px; }
select { width: 100%; padding: 6px 8px; border: 1px solid var(--medot-border, #30363d); border-radius: var(--ui-radius, 0px); background: var(--medot-canvas, #0d1117); color: var(--medot-text-strong, #e6edf3); }
p { color: var(--medot-muted, #8b949e); font-size: 12px; }
</style>
