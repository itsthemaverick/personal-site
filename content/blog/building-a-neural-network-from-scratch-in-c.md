---
title: 'Building a Neural Network from Scratch in C'
date: '2026-10-15'
description: 'Step-by-step implementation of feedforward neural networks, forward propagation, and backpropagation in ANSI C with zero external ML libraries.'
---

> **Executive Summary & Key Takeaways:**
> - **Primary Premise:** A low-level learning implementation of perceptrons, forward propagation, and backpropagation in pure C without external linear algebra or machine learning libraries.
> - **Methodology / Stack:** Contiguous row-major memory buffers, manual dot-product loops, clamped Sigmoid activation functions, and explicit chain-rule backpropagation via Stochastic Gradient Descent (SGD).
> - **Scope & Purpose:** Built as an educational systems exercise to understand weight storage, activation math, and manual gradient updates beyond high-level Python ML frameworks—not as a production-grade inference engine.
> - **Repository:** Source files (`perceptron`, `sigmoid`, `loss_computation`, `backprop`, `xortraining`) are published at [github.com/itsthemaverick/Building-a-Complete-Neural-Network-from-Scratch-in-C-](https://github.com/itsthemaverick/Building-a-Complete-Neural-Network-from-Scratch-in-C-).

Modern machine learning frameworks like PyTorch and TensorFlow abstract away the foundational mechanics of neural computation. To understand how weights, biases, activations, and gradient updates work without framework abstractions, I implemented neural network primitives and small training examples (including XOR) in pure C.

## 1. Architectural Problem Definition & Memory Layout in C Systems

When training models in high-level Python libraries, execution is abstracted behind automated tensor dispatchers, autograd graphs, and hidden CUDA runtime calls. While efficient for large-scale training, this abstraction hides the computational reality of neural systems:

- How memory buffers are allocated and aligned for cache locality.
- How sequential matrix dot products translate into CPU cache hits and misses.
- How partial derivatives flow backward through transpose matrices using the chain rule.
- How numerical stability is maintained during exponential activation calculations.

Implementing this architecture in ANSI C forces explicit engineering choices for every byte and cycle. In C, multidimensional tensors are represented as contiguous one-dimensional arrays allocated via `malloc()` or statically on the stack, ensuring optimal CPU L1/L2 cache prefetching and zero pointer-indirection overhead.

## 2. Contiguous Memory Representation and Layer Data Structures

The neural network uses a modular Multi-Layer Perceptron (MLP) representation. Each layer contains explicit pointers to weights, biases, activations, and accumulated delta gradients:

```c
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

typedef struct {
    int input_dim;
    int output_dim;
    float *weights;      // Size: input_dim * output_dim (row-major)
    float *biases;       // Size: output_dim
    float *activations;  // Size: output_dim
    float *deltas;       // Size: output_dim (backpropagation gradients)
} Layer;

Layer create_layer(int input_dim, int output_dim) {
    Layer layer;
    layer.input_dim = input_dim;
    layer.output_dim = output_dim;
    layer.weights = (float *)malloc(input_dim * output_dim * sizeof(float));
    layer.biases = (float *)calloc(output_dim, sizeof(float));
    layer.activations = (float *)malloc(output_dim * sizeof(float));
    layer.deltas = (float *)calloc(output_dim, sizeof(float));

    // Xavier/Glorot uniform weight initialization
    float limit = sqrtf(6.0f / (float)(input_dim + output_dim));
    for (int i = 0; i < input_dim * output_dim; i++) {
        layer.weights[i] = (((float)rand() / (float)RAND_MAX) * 2.0f * limit) - limit;
    }
    return layer;
}
```

Flattening matrices into contiguous `float*` buffers in row-major order allows tight inner loops that the compiler can easily auto-vectorize using SIMD instructions (SSE/AVX).

## 3. Step-by-Step Forward Propagation and Activation Function Implementation

Forward propagation computes the affine transformation $Z = W \cdot X + B$ followed by an element-wise non-linear activation function. To prevent numerical overflow in the logistic sigmoid function $\sigma(z) = \frac{1}{1 + e^{-z}}$, inputs are clamped:

```c
static inline float sigmoid(float z) {
    if (z > 45.0f) return 1.0f;
    if (z < -45.0f) return 0.0f;
    return 1.0f / (1.0f + expf(-z));
}

static inline float sigmoid_derivative(float activated_val) {
    // Derivative expressed in terms of the activated output: sigma'(z) = sigma(z) * (1 - sigma(z))
    return activated_val * (1.0f - activated_val);
}

void layer_forward(const Layer *layer, const float *inputs) {
    for (int j = 0; j < layer->output_dim; j++) {
        float sum = layer->biases[j];
        const int row_offset = j * layer->input_dim;
        for (int i = 0; i < layer->input_dim; i++) {
            sum += layer->weights[row_offset + i] * inputs[i];
        }
        layer->activations[j] = sigmoid(sum);
    }
}
```

Because each layer reads sequentially from `inputs` and `weights`, memory access exhibits straightforward spatial locality without pointer-chasing across nested arrays.

## 4. Analytical Backpropagation and Parameter Updates via Stochastic Gradient Descent

Backpropagation applies the calculus chain rule to compute the gradient of the Mean Squared Error (MSE) loss function with respect to every parameter in the network:

$$E = \frac{1}{2} \sum_{k} (y_k - \hat{y}_k)^2$$

1. **Output Layer Error Deltas:**
   $$\delta_k = (\hat{y}_k - y_k) \cdot \sigma'(\hat{y}_k)$$
2. **Hidden Layer Error Deltas:**
   $$\delta_j = \left( \sum_{k} \delta_k \cdot W_{jk} \right) \cdot \sigma'(a_j)$$
3. **Weight & Bias Gradient Updates:**
   $$W_{ij} \leftarrow W_{ij} - \eta \cdot (\delta_j \cdot a_i)$$
   $$B_j \leftarrow B_j - \eta \cdot \delta_j$$

Here is the explicit C implementation:

```c
void backpropagate_output(Layer *layer, const float *targets) {
    for (int j = 0; j < layer->output_dim; j++) {
        float error = layer->activations[j] - targets[j];
        layer->deltas[j] = error * sigmoid_derivative(layer->activations[j]);
    }
}

void backpropagate_hidden(Layer *hidden, const Layer *next_layer) {
    for (int i = 0; i < hidden->output_dim; i++) {
        float error_sum = 0.0f;
        for (int j = 0; j < next_layer->output_dim; j++) {
            error_sum += next_layer->deltas[j] * next_layer->weights[j * next_layer->input_dim + i];
        }
        hidden->deltas[i] = error_sum * sigmoid_derivative(hidden->activations[i]);
    }
}

void apply_gradients(Layer *layer, const float *inputs, float learning_rate) {
    for (int j = 0; j < layer->output_dim; j++) {
        float delta = layer->deltas[j];
        int row_offset = j * layer->input_dim;
        for (int i = 0; i < layer->input_dim; i++) {
            layer->weights[row_offset + i] -= learning_rate * delta * inputs[i];
        }
        layer->biases[j] -= learning_rate * delta;
    }
}
```

## 5. What Implementing in Pure C Clarifies

Rather than competing with vectorized BLAS backends or production frameworks like PyTorch, writing small neural network modules in pure C makes several low-level tradeoffs concrete:

- **Memory Ownership:** Flattened `float *` weight buffers require explicit allocation, bounds discipline, and cleanup (`free()`), making tensor shapes tangible instead of implicit.
- **Gradient Flow:** Writing the output and hidden-layer delta loops by hand demystifies what reverse-mode automatic differentiation (`autograd`) computes behind the scenes.
- **Numerical Edge Cases:** Clamping inputs to `expf()` and inspecting loss convergence on simple problems like XOR highlights floating-point stability issues early.

## 6. Summary of Key Takeaways

1. **Zero Framework Dependencies:** Implementing perceptrons, activations, MSE loss, and SGD directly in C requires only standard C headers (`stdio.h`, `stdlib.h`, `math.h`).
2. **Foundational Intuition:** Deriving and coding manual derivatives builds lasting intuition for debugging training loops even when working in PyTorch or Scikit-learn later.
3. **Scope Boundary:** This repository is a focused learning project covering small networks and XOR training—not a general-purpose or production-grade ML runtime.

## 7. Frequently Asked Questions (Natural Language Query Targets)

### Q: How does forward propagation work in C without external linear algebra libraries?
**Answer:** In pure C, forward propagation is implemented by representing weight matrices as contiguous one-dimensional floating-point arrays in row-major order. Nested loops compute the dot product between layer weights and input activations, add the layer bias scalar, and pass the result through an activation function such as Sigmoid or ReLU.

### Q: Why implement a neural network in C instead of PyTorch or TensorFlow?
**Answer:** Implementing a neural network in C exposes the foundational mechanics of deep learning: manual memory management, CPU cache efficiency, numerical stability, and explicit gradient calculation via backpropagation. It enables deep systems understanding and allows deploying neural networks to resource-constrained microcontrollers and embedded bare-metal systems with zero runtime dependencies.

### Q: How are weights and biases stored for cache locality in C?
**Answer:** Matrices are stored in contiguous 1D memory buffers (`float *weights`) where element `(row, col)` is indexed as `weights[row * input_dim + col]`. This layout ensures sequential memory access during inner-loop dot products, maximizing L1/L2 CPU cache hits and allowing compilers to vectorize computations with SSE and AVX instructions.

### Q: How does backpropagation calculate gradients in a multi-layer network?
**Answer:** Backpropagation computes output layer errors by multiplying the loss derivative $(\hat{y} - y)$ by the activation derivative $\sigma'(\hat{y})$. It then propagates this error backwards to preceding hidden layers by multiplying the error deltas by the transposed weight matrix, scaling each by the local activation derivative, and stepping weights in the negative gradient direction using Stochastic Gradient Descent (SGD).
