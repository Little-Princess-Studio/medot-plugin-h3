import type { ModelContribution } from '@core/modelManagement/contracts';

/**
 * H3 model support shared by game templates.
 *
 * The nodes these requirements name run through the editor's host services;
 * Model declarations belong to this independent plugin rather than a game
 * template, so switching projects does not remove shared model settings.
 */
export const H3_MODEL_CONTRIBUTIONS: readonly ModelContribution[] = [
  { id: 'walking.h3.comfyui', groupId: 'walking.h3', groupLabel: 'H3', localFamily: 'h3', pipeline: 'h3Walking', precision: 'int8', label: 'ComfyUI · INT8', capability: 'walking-video', connection: 'comfyui', provider: 'comfyui', model: 'H3', execution: 'available',
    requiredFiles: ['minimax_h3_ref2va_pruned_int8_convrot.safetensors', 'qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors', 'minimax_h3_video_vae_int8_convrot.safetensors', 'minimax_h3_audio_vae_fp32.safetensors'],
    requiredNodes: ['MiniMaxH3ReferenceToVideo', 'EmptyMiniMaxH3LatentAV', 'UNETLoader', 'CLIPLoader', 'VAELoader', 'KSampler', 'ImageBatch', 'RepeatImageBatch', 'ImageFromBatch', 'ImageStitch'] },
  { id: 'walking.h3.official', groupId: 'walking.h3', groupLabel: 'H3', localFamily: 'h3', label: 'MiniMax API', capability: 'walking-video', connection: 'official-api', provider: 'minimax', model: 'MiniMax-H3', execution: 'available', documentationUrl: 'https://platform.minimax.io/docs/api-reference/video-generation-v2-create' },
  { id: 'walking.h3.comfyui.int4', groupId: 'walking.h3', groupLabel: 'H3', localFamily: 'h3', pipeline: 'h3Walking', precision: 'int4', label: 'ComfyUI · INT4', capability: 'walking-video', connection: 'comfyui', provider: 'comfyui', model: 'H3 INT4', execution: 'available',
    requiredFiles: ['minimaxH3INT4Convrot_ref2vPrunedInt4.safetensors', 'qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors', 'minimax_h3_video_vae_int8_convrot.safetensors', 'minimax_h3_audio_vae_fp32.safetensors'],
    requiredNodes: ['MiniMaxH3ReferenceToVideo', 'EmptyMiniMaxH3LatentAV', 'UNETLoader', 'CLIPLoader', 'VAELoader', 'KSampler', 'ImageBatch', 'RepeatImageBatch', 'ImageFromBatch', 'ImageStitch'] },
];
