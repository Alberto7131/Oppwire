import numpy as np

from oppwire.learn.model import fit

X = np.array([[1, 0], [0.9, 0.1], [0, 1], [0.1, 0.9]], dtype=np.float32)


def test_fit_separates_classes_and_returns_probabilities():
    head = fit(X, ["a", "a", "b", "b"], np.ones(4))
    p = head.proba(X)
    assert [head.classes[i] for i in p.argmax(1)] == ["a", "a", "b", "b"]
    assert np.allclose(p.sum(1), 1)


def test_sample_weight_outvotes_a_contradicting_label():
    same = np.array([[1, 0], [1, 0]], dtype=np.float32)
    head = fit(same, ["a", "b"], np.array([1.0, 5.0]))
    assert head.classes[head.proba(same[:1]).argmax()] == "b"


def test_a_rare_class_is_not_swamped():
    Xs = np.array([[1, 0]] * 20 + [[0, 1]], dtype=np.float32)
    head = fit(Xs, ["a"] * 20 + ["b"], np.ones(21))
    assert head.classes[head.proba(Xs[-1:]).argmax()] == "b"
