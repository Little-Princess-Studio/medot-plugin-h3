import { pluginRegistry } from '@core/plugins/core/PluginRegistry';
import { H3_MODEL_CONTRIBUTIONS } from './modelContributions';
import { registerGenerationAdapters } from '@core/modelManagement/generationRegistry';
import H3Parameters from './H3Parameters.vue';

export default async function registerH3Plugin(): Promise<boolean> {
  const registered = await pluginRegistry.register({
    id: 'generation-h3',
    name: 'H3',
    version: '0.1.0',
    author: 'Medot Team',
    category: 'custom',
    contributes: { models: [...H3_MODEL_CONTRIBUTIONS] }
  }, new Map(), new Map());
  if (registered) registerGenerationAdapters('generation-h3', [
    { id: 'h3-local', provider: 'comfyui', model: 'H3', pipeline: 'h3Walking', sizes: ['512x512', '1024x1024'], referenceCount: 2, warmup: 'h3Walking', output: { width: 1152, height: 512 }, precisionFamily: 'h3', parametersComponent: H3Parameters,
      walking: true, effectiveSize: '384×512', effectiveSizeLabel: 'assetCanvas.walking.h3Strip', walkingFrameLabel: 'assetCanvas.walking.h3Strip', promptRoles: 'assetCanvas.walking.h3PromptRoles', locksReferenceMode: true },
    { id: 'h3-official', provider: 'minimax', model: 'MiniMax-H3', pipeline: 'h3Walking', sizes: ['1024x1024'], referenceCount: 1, output: { width: 1152, height: 512 },
      walking: true, effectiveSize: '384×512', effectiveSizeLabel: 'assetCanvas.walking.h3Strip', walkingFrameLabel: 'assetCanvas.walking.h3Strip', promptRoles: 'assetCanvas.walking.h3PromptRoles' }
  ]);
  return registered;
}
