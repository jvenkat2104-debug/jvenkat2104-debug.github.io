# Quantum computing

**Level: Beginner** · Start with school algebra, basic probability, and a little Python.

A quantum computer uses **qubits** and quantum gates to process information. You can explore how this works on a laptop by simulating one qubit. If you enjoy the mathematics, you can move on to circuits and algorithms. If you want to understand how real devices make and measure qubits, study physics and electronics alongside the mathematics.

## What maths and physics do I need?

| Topic | Start with | Why it matters |
| --- | --- | --- |
| Mathematics | Vectors, matrix multiplication, complex numbers, and probability | A qubit state is a vector. Gates transform it, and squared amplitude magnitudes give measurement probabilities. |
| Physics | Waves, interference, and basic measurement concepts | Interference helps explain how amplitudes reinforce or cancel. Quantum mechanics, electromagnetism, and lab methods become important for hardware work. |
| Programming | Python functions, lists, loops, and small tests | You can calculate a gate’s effect, predict an outcome, and check your calculation in a simulator. |

For a first circuit, start with two-element vectors and probability. Learn tensor products when you move to multiple qubits. If you’re interested in devices, also explore electronics, signals, and experimental measurement. See [Physics and Quantum Technology Pathways](../../choose-your-branch/physics-and-quantum-pathways.md) for degree choices.

## What tools should I start with?

1. **Paper or a notebook.** Work through a two-element vector and predict the result of a gate.
2. **Python 3.** Run the example below with the standard library. It needs no package installation, account, or quantum hardware.
3. **A circuit simulator.** After the exercise, use the NPTEL course below to see the same ideas expressed as circuits in Qiskit. Treat older installation instructions as version-specific.

## First lab — Apply the same gate twice

A classical bit has value 0 or 1. A qubit can have a state described by two amplitudes, one for each of those possible measurement outcomes. Starting with state `|0⟩`, a Hadamard gate produces a superposition with equal probabilities of measuring 0 and 1. Apply the gate again **before measuring** and the two contributions to outcome 1 cancel.

Save this as `first_qubit.py` and run `python first_qubit.py`.

```python
from math import sqrt


def hadamard(state):
    zero, one = state
    return (zero + one) / sqrt(2), (zero - one) / sqrt(2)


state = (1, 0)
for step in (1, 2):
    state = hadamard(state)
    probabilities = [round(abs(amplitude) ** 2, 3) for amplitude in state]
    print(f"After gate {step}: P(0), P(1) = {probabilities}")
```

Expect `[0.5, 0.5]` after the first gate and `[1.0, 0.0]` after the second. The script computes probabilities without taking a measurement between gates. Try drawing the two gate operations on paper and explaining where the minus sign matters.

## Where to study in India

These examples describe different routes. Check the current admissions notice or course listing for eligibility, dates, prerequisites, and fees.

| Institution | Offering | When to look at it |
| --- | --- | --- |
| IISc Bengaluru | BS (Research), with Physics among the available majors | After Class 12, if you want a broad science foundation before specializing. [IISc undergraduate programmes](https://ug.iisc.ac.in/) |
| IIT Jodhpur | Interdisciplinary specialization in Quantum Information and Computation listed for several B.Tech branches | During an eligible B.Tech. Check which options apply to your branch and cohort. [IIT Jodhpur academic options](https://www.iitj.ac.in/office-of-academics/en/specialization-minor-dual-degree) |
| IIT Madras and IBM instructors via NPTEL | Introduction to Quantum Computing: Quantum Algorithms and Qiskit | Use the archived course preview to explore the subject. Check NPTEL separately for live runs or certification. [NPTEL course preview](https://onlinecourses.nptel.ac.in/e-learning/preview/noc21_cs103) |
| IISc Bengaluru | M.Tech in Quantum Technology | After a qualifying degree. Consult the current selection and eligibility rules. [IISc Quantum Technology programme](https://iqti.iisc.ac.in/academics/) |
| IIT Jodhpur | M.Tech in Quantum Technologies | After a qualifying degree. Review the programme and the admissions notice for your intake. [IIT Jodhpur programme](https://www.iitj.ac.in/qic/en/m.tech.) |

## What to learn next

Start with single-qubit gates and measurement, then build a two-qubit circuit to study **entanglement**. After ideal circuits, study noise and why errors matter when you run a computation on hardware. If you are interested in quantum analytics, look at how data enters and leaves the algorithm and compare the full workload against a strong classical baseline.

Quantum algorithms may help with specific problems, including some simulation and learning tasks. A working circuit in a simulator shows that you understand its behavior. A claim of practical advantage needs a fair comparison on a relevant problem. [Research on classical baselines in quantum machine learning](https://www.nature.com/articles/s41467-021-22539-9)

[Back to AI, Data and Career Pathways](index.md)
