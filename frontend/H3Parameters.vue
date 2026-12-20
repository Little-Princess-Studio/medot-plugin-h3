<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { useAssetCanvasStore } from '@core/store/useAssetCanvasStore';
import { useLocalModelSettingsStore } from '@core/store/useLocalModelSettingsStore';
import { useProjectStore } from '@core/store/useProjectStore';
import { useCanvasSetStore } from '@core/store/useCanvasSetStore';
import { useAgentWorkspaceStore } from '@core/store/useAgentWorkspaceStore';
import { escalateCanvasApprovalToUser } from '@core/agent/orchestration/canvasApprovalWakeup';

const props = defineProps<{ nodeId: string; running: boolean }>();
const canvas = useAssetCanvasStore();
const models = useLocalModelSettingsStore();
const projectStore = useProjectStore();
const canvasSets = useCanvasSetStore();
const workspaceStore = useAgentWorkspaceStore();
const { t } = useI18n();

const recipe = computed(() => canvas.getNode(props.nodeId)?.generation);
const precision = computed(() => recipe.value?.referenceMode === 'templateAppearance' ? (recipe.value.h3Quantization === 'int8' ? 'int8' : 'auto') : 'auto');
const effective = computed(() => models.settings?.defaults.find((entry) => entry.family === 'h3')?.effective);
const frameIndices = computed(() => recipe.value?.referenceMode === 'templateAppearance' ? recipe.value.h3FrameIndices : undefined);

const stepA = computed(() => frameIndices.value?.[0] ?? 42);
const neutral = computed(() => frameIndices.value?.[1] ?? 12);
const stepB = computed(() => frameIndices.value?.[2] ?? 92);

const exportingPool = ref(false);
const poolStatus = ref('');

onMounted(() => { void models.load(); });

function change(event: Event): void {
  if (!(event.target instanceof HTMLSelectElement) || recipe.value?.referenceMode !== 'templateAppearance') return;
  const { h3Quantization: _precision, ...value } = recipe.value;
  if (event.target.value === 'auto') canvas.setGenerationRecipe(props.nodeId, value);
  else if (event.target.value === 'int8') {
    canvas.setGenerationRecipe(props.nodeId, { ...value, h3Quantization: 'int8' });
  }
}

function updateFrameIndex(slot: 0 | 1 | 2, event: Event): void {
  if (!(event.target instanceof HTMLInputElement) || recipe.value?.referenceMode !== 'templateAppearance') return;
  const parsed = Number.parseInt(event.target.value, 10);
  if (!Number.isFinite(parsed)) return;
  const clamped = Math.max(0, Math.min(123, parsed));
  const next: [number, number, number] = [stepA.value, neutral.value, stepB.value];
  next[slot] = clamped;
  canvas.setGenerationRecipe(props.nodeId, { ...recipe.value, h3FrameIndices: next });
}

function clearFrameIndices(): void {
  if (recipe.value?.referenceMode !== 'templateAppearance') return;
  const { h3FrameIndices: _removed, ...rest } = recipe.value;
  canvas.setGenerationRecipe(props.nodeId, rest);
}

async function openInteractiveFramePicker(): Promise<void> {
  const projectPath = projectStore.project.projectPath;
  if (!projectPath || !isTauri() || exportingPool.value) return;
  exportingPool.value = true;
  poolStatus.value = '';
  try {
    const exported = await invoke<{
      runId: string;
      framesDir: string;
      recommendedFrames: [number, number, number];
    }>('h3_export_frame_pool', {
      projectRoot: projectPath,
      runId: null,
      comfyOutputDir: null
    });
    escalateCanvasApprovalToUser({
      conversationId: workspaceStore.conversationId || 'default',
      projectPath,
      taskId: `manual-framepick:${props.nodeId}:${Date.now()}`,
      roleId: 'core.pm',
      nodeId: props.nodeId,
      mode: 'framePick',
      framesDir: exported.framesDir,
      recommendedFrames: frameIndices.value ?? exported.recommendedFrames,
      ...(canvasSets.activeSetId ? { setId: canvasSets.activeSetId } : {})
    });
    poolStatus.value = exported.runId;
  } catch (err) {
    poolStatus.value = err instanceof Error ? err.message : String(err);
  } finally {
    exportingPool.value = false;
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
    </select>
  </label>

  <div
    class="h3-frames"
    data-testid="generation-h3-frame-indices"
  >
    <div class="h3-frames__head">
      <span>{{ t('assetCanvas.walking.h3FrameIndices') }}</span>
      <button
        v-if="frameIndices !== undefined"
        type="button"
        class="h3-frames__link"
        :disabled="running"
        @click="clearFrameIndices"
      >
        {{ t('app.localModels.auto') }}
      </button>
    </div>
    <div class="h3-frames__grid">
      <label class="h3-frames__cell">
        <span>A</span>
        <input
          type="number"
          min="0"
          max="123"
          data-testid="generation-h3-frame-a"
          :value="stepA"
          :disabled="running"
          @change="updateFrameIndex(0, $event)"
        >
      </label>
      <label class="h3-frames__cell">
        <span>N</span>
        <input
          type="number"
          min="0"
          max="123"
          data-testid="generation-h3-frame-n"
          :value="neutral"
          :disabled="running"
          @change="updateFrameIndex(1, $event)"
        >
      </label>
      <label class="h3-frames__cell">
        <span>B</span>
        <input
          type="number"
          min="0"
          max="123"
          data-testid="generation-h3-frame-b"
          :value="stepB"
          :disabled="running"
          @change="updateFrameIndex(2, $event)"
        >
      </label>
    </div>
    <button
      type="button"
      class="h3-frames__pick-btn"
      data-testid="generation-h3-open-frame-picker"
      :disabled="running || exportingPool || !projectStore.project.projectPath"
      @click="openInteractiveFramePicker"
    >
      {{ exportingPool ? t('assetCanvas.walking.h3ExportingPool') : t('assetCanvas.walking.h3OpenFramePicker') }}
    </button>
    <p
      v-if="poolStatus"
      class="h3-frames__status"
    >
      {{ poolStatus }}
    </p>
  </div>

  <p data-testid="generation-h3-hint">
    {{ t('assetCanvas.walking.h3PipelineHint') }}
  </p>
</template>

<style scoped>
label { display: grid; gap: 6px; }
select, input {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid var(--medot-border);
  border-radius: var(--ui-radius);
  background: var(--medot-bg-app);
  color: var(--medot-text-strong);
}
p { color: var(--medot-text-muted); font-size: 12px; margin: 0; }
.h3-frames { display: grid; gap: 6px; margin-top: 8px; }
.h3-frames__head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; }
.h3-frames__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.h3-frames__cell { display: grid; gap: 2px; font-size: 11px; color: var(--medot-text-muted); }
.h3-frames__link {
  border: 0;
  background: transparent;
  color: var(--medot-accent);
  font-size: 11px;
  cursor: pointer;
  padding: 0;
}
.h3-frames__pick-btn {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid var(--medot-border);
  border-radius: var(--ui-radius);
  background: var(--medot-bg-surface-muted);
  color: var(--medot-text-primary);
  font-size: 12px;
  cursor: pointer;
}
.h3-frames__pick-btn:hover:not(:disabled) {
  border-color: var(--medot-accent);
  color: var(--medot-accent);
}
.h3-frames__status { font-size: 11px; word-break: break-all; }
</style>
