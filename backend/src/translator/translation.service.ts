import { Injectable } from '@nestjs/common';
import * as CryptoJS from 'crypto-js';
const sanitizeHtml = require('sanitize-html');

import { ExtractionResult } from './interfaces/extraction-result.interface';

@Injectable()
export class TranslationService {
  private sanitize(value: string): string {
    return sanitizeHtml(value, {
      allowedTags: [],
      allowedAttributes: {},
    }).trim();
  }

  private generateHash(value: string): string {
    return CryptoJS.MD5(value).toString();
  }

  extractStrings(input: any): ExtractionResult {
    const dictionary: Record<string, string> = {};

    let stringCount = 0;

    const dfs = (node: any): any => {
      if (typeof node === 'string' && node.trim().length > 0) {
        stringCount++;

        const sanitized = this.sanitize(node);

        const hash = this.generateHash(sanitized);

        if (!dictionary[hash]) {
          dictionary[hash] = sanitized;
        }

        return `__HASH_${hash}__`;
      }

      if (Array.isArray(node)) {
        return node.map(dfs);
      }

      if (node && typeof node === 'object') {
        const output: any = {};

        for (const key of Object.keys(node)) {
          output[key] = dfs(node[key]);
        }

        return output;
      }

      return node;
    };

    const blueprint = dfs(input);

    return {
      blueprint,
      dictionary,
      stringCount,
      uniqueCount: Object.keys(dictionary).length,
    };
  }

  rebuildStructure(
    blueprint: any,
    translatedDictionary: Record<string, string>,
  ): any {
    const dfs = (node: any): any => {
      if (typeof node === 'string') {
        const match = node.match(/^__HASH_(.*?)__$/);

        if (match) {
          const hash = match[1];

          return translatedDictionary[hash] ?? '';
        }

        return node;
      }

      if (Array.isArray(node)) {
        return node.map(dfs);
      }

      if (node && typeof node === 'object') {
        const output: any = {};

        for (const key of Object.keys(node)) {
          output[key] = dfs(node[key]);
        }

        return output;
      }

      return node;
    };

    return dfs(structuredClone(blueprint));
  }
}
