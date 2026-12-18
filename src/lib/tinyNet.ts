/** A 2 → 8 → 8 → 1 neural network, small enough to train in the browser every frame. */
export interface Sample {
  x: number; // -1 (left) to 1 (right)
  y: number; // -1 (bottom) to 1 (top)
  target: 0 | 1; // 0 = web, 1 = AI/ML
}

const SIZES = [2, 8, 8, 1];
const LEARNING_RATE = 0.02;
const WEIGHT_DECAY = 0.0004;

interface Layer {
  inputs: number;
  outputs: number;
  params: Float64Array; // weights row by row, then biases
  grads: Float64Array;
  m: Float64Array;
  v: Float64Array;
}

export class TinyNet {
  epoch = 0;
  private layers: Layer[];
  private activations = SIZES.map((n) => new Float64Array(n));
  private deltas = SIZES.map((n) => new Float64Array(n));

  constructor() {
    this.layers = SIZES.slice(1).map((outputs, i) => {
      const inputs = SIZES[i];
      const count = outputs * (inputs + 1);
      const params = new Float64Array(count);
      for (let k = 0; k < inputs * outputs; k++) {
        params[k] = (Math.random() * 2 - 1) * Math.sqrt(6 / (inputs + outputs));
      }
      return {
        inputs,
        outputs,
        params,
        grads: new Float64Array(count),
        m: new Float64Array(count),
        v: new Float64Array(count),
      };
    });
  }

  /** Probability that a point belongs to the AI/ML class. */
  predict(x: number, y: number): number {
    const a = this.activations;
    a[0][0] = x * 2;
    a[0][1] = y * 2;
    this.layers.forEach((layer, l) => {
      const { inputs, outputs, params } = layer;
      const isLast = l === this.layers.length - 1;
      for (let o = 0; o < outputs; o++) {
        let sum = params[inputs * outputs + o];
        for (let i = 0; i < inputs; i++) sum += params[o * inputs + i] * a[l][i];
        a[l + 1][o] = isLast ? 1 / (1 + Math.exp(-sum)) : Math.tanh(sum);
      }
    });
    return a[a.length - 1][0];
  }

  /** One full-batch Adam step. */
  train(samples: Sample[]) {
    this.epoch++;
    this.layers.forEach((layer) => layer.grads.fill(0));

    for (const sample of samples) {
      const p = this.predict(sample.x, sample.y);
      this.deltas[this.deltas.length - 1][0] = p - sample.target;

      for (let l = this.layers.length - 1; l >= 0; l--) {
        const { inputs, outputs, params, grads } = this.layers[l];
        const input = this.activations[l];
        const delta = this.deltas[l + 1];
        const previous = this.deltas[l];
        previous.fill(0);
        for (let o = 0; o < outputs; o++) {
          for (let i = 0; i < inputs; i++) {
            grads[o * inputs + i] += delta[o] * input[i];
            previous[i] += delta[o] * params[o * inputs + i];
          }
          grads[inputs * outputs + o] += delta[o];
        }
        for (let i = 0; i < inputs; i++) previous[i] *= 1 - input[i] * input[i];
      }
    }

    const c1 = 1 - Math.pow(0.9, this.epoch);
    const c2 = 1 - Math.pow(0.999, this.epoch);
    for (const { params, grads, m, v } of this.layers) {
      for (let k = 0; k < params.length; k++) {
        const g = grads[k] / samples.length + WEIGHT_DECAY * params[k];
        m[k] = 0.9 * m[k] + 0.1 * g;
        v[k] = 0.999 * v[k] + 0.001 * g * g;
        params[k] -= (LEARNING_RATE * (m[k] / c1)) / (Math.sqrt(v[k] / c2) + 1e-8);
      }
    }
  }

  accuracy(samples: Sample[]): number {
    const right = samples.filter((s) => this.predict(s.x, s.y) > 0.5 === (s.target === 1));
    return right.length / samples.length;
  }
}
