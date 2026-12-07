"""Build the benchmark report from saved Roboflow annotations and predictions."""

from collections import Counter, defaultdict
import argparse
import json
from pathlib import Path
from urllib.parse import quote


ROOT = Path(__file__).resolve().parent
IOU_THRESHOLD = 0.50


def bounds(box):
    x, y, width, height = (box[key] for key in ("x", "y", "width", "height"))
    return x - width / 2, y - height / 2, x + width / 2, y + height / 2


def iou(first, second):
    ax, ay, ar, ab = bounds(first)
    bx, by, br, bb = bounds(second)
    area = max(0, min(ar, br) - max(ax, bx)) * max(0, min(ab, bb) - max(ay, by))
    return area / (first["width"] * first["height"] + second["width"] * second["height"] - area)


def match_boxes(expected, predicted):
    # Match objects by position first so the wrong label counts as a confusion.
    candidates = sorted(
        ((iou(a, b), ai, bi) for ai, a in enumerate(expected) for bi, b in enumerate(predicted)),
        key=lambda item: (-item[0], item[1], item[2]),
    )
    used_expected, used_predicted = set(), set()
    matches = []
    for overlap, ai, bi in candidates:
        if overlap < IOU_THRESHOLD:
            break
        if ai in used_expected or bi in used_predicted:
            continue
        used_expected.add(ai)
        used_predicted.add(bi)
        matches.append((expected[ai]["label"], predicted[bi]["class"]))
    missing = [a["label"] for ai, a in enumerate(expected) if ai not in used_expected]
    extra = [b["class"] for bi, b in enumerate(predicted) if bi not in used_predicted]
    return matches, missing, extra


def rate(numerator, denominator):
    if not denominator:
        return f"{numerator}/{denominator} (chưa có mẫu)"
    return f"{numerator}/{denominator} ({numerator / denominator:.1%})"


def image_link(path):
    return f"[{Path(path).stem}]({quote(path)})"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--predictions", type=Path, default=ROOT / "predictions-v8.json")
    parser.add_argument("--ground-truth-overrides", type=Path)
    parser.add_argument("--report", type=Path, default=ROOT / "bao-cao.md")
    args = parser.parse_args()

    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    snapshot = json.loads(args.predictions.read_text(encoding="utf-8"))
    overrides = {}
    if args.ground_truth_overrides:
        overrides = json.loads(args.ground_truth_overrides.read_text(encoding="utf-8"))
    if not overrides.keys() <= {image["file"] for image in manifest["images"]}:
        raise ValueError("Ground-truth override references an unknown image")
    support, correct, missing_counts, extra_counts = Counter(), Counter(), Counter(), Counter()
    confusions = defaultdict(list)
    images_ok = multi_ok = multi_total = predicted_total = 0
    image_rows = []

    for image in manifest["images"]:
        response = snapshot["images"][image["id"]]
        if "error" in response:
            raise ValueError(f"Inference failed: {image['file']}: {response['error']}")
        if (image["width"], image["height"]) != (response["image"]["width"], response["image"]["height"]):
            raise ValueError(f"Coordinate systems differ: {image['file']}")
        expected = overrides.get(image["file"], image["boxes"])
        predicted = [box for box in response["predictions"] if box["confidence"] >= snapshot["confidence"]]
        support.update(box["label"] for box in expected)
        predicted_total += len(predicted)
        matches, missing, extra = match_boxes(expected, predicted)
        missing_counts.update(missing)
        extra_counts.update(extra)
        errors = []
        for expected_label, predicted_label in matches:
            if expected_label == predicted_label:
                correct[expected_label] += 1
            else:
                confusions[expected_label, predicted_label].append(image["file"])
                errors.append(f"{expected_label} → {predicted_label}")
        perfect = not (errors or missing or extra)
        images_ok += perfect
        if len(expected) > 1:
            multi_total += 1
            multi_ok += perfect
        notes = errors + [f"Bỏ sót {label}" for label in missing] + [f"Thừa {label}" for label in extra]
        image_rows.append(
            f"| {image_link(image['file'])} | {', '.join(b['label'] for b in expected) or '—'} | "
            f"{', '.join(b['class'] for b in predicted) or '—'} | {'; '.join(notes) or 'Đúng toàn bộ'} |"
        )

    num_images = len(manifest["images"])
    num_objects = sum(support.values())
    num_correct = sum(correct.values())
    wrong_by_expected = Counter()
    for (label, _), files in confusions.items():
        wrong_by_expected[label] += len(files)
    assert num_correct + sum(wrong_by_expected.values()) + sum(missing_counts.values()) == num_objects
    assert num_correct + sum(wrong_by_expected.values()) + sum(extra_counts.values()) == predicted_total
    confusion_rows = [
        f"| {expected} | {predicted} | {len(files)} | {', '.join(image_link(path) for path in dict.fromkeys(files))} |"
        for (expected, predicted), files in sorted(confusions.items(), key=lambda pair: (-len(pair[1]), pair[0]))
    ] or ["| — | — | 0 | Chưa thấy lỗi nhầm mã trong bộ này |"]
    class_rows = [
        f"| {label} | {support[label]} | {correct[label]} | {wrong_by_expected[label]} | {missing_counts[label]} | {extra_counts[label]} |"
        for label in sorted(support.keys() | extra_counts.keys(), key=lambda label: (-(wrong_by_expected[label] + missing_counts[label]), label))
    ]
    rare = ("00", "23 - CTA", "23 - PAP", "92- CPP", "93-CPP")
    rare_summary = ", ".join(f"`{label}` có {support[label]} ký hiệu" for label in rare)
    report = [
        "# Kết quả kiểm thử RecycleScan · GanNhan",
        "",
        f"Model `{snapshot['model']}`, ngưỡng điểm dự đoán {snapshot['confidence']:.0%}. "
        f"Đánh giá {num_images} ảnh thuộc tập Test hiện tại của dự án GanNhan, có {num_objects} ký hiệu gán nhãn. "
        "Nhãn và hộp chuẩn được lấy từ Roboflow. Ghép từng hộp dự đoán với tối đa một hộp chuẩn, "
        f"ưu tiên hộp chồng lấn cao nhất và yêu cầu IoU ≥ {IOU_THRESHOLD:.2f}.",
        (f"Nhãn chuẩn bổ sung từ `{args.ground_truth_overrides.name}`." if args.ground_truth_overrides else ""),
        "",
        "| Chỉ số | Kết quả |",
        "|---|---:|",
        f"| Ký hiệu đọc đúng trên tổng số ký hiệu thật | {rate(num_correct, num_objects)} |",
        f"| Dự đoán đúng trên tổng số dự đoán | {rate(num_correct, predicted_total)} |",
        f"| Ảnh đúng toàn bộ, không thiếu hoặc thừa ký hiệu | {rate(images_ok, num_images)} |",
        f"| Ảnh có nhiều ký hiệu đúng toàn bộ | {rate(multi_ok, multi_total)} |",
        f"| Nhầm mã sau khi ghép đúng vị trí | {sum(wrong_by_expected.values())} |",
        f"| Bỏ sót ký hiệu | {sum(missing_counts.values())} |",
        f"| Phát hiện thừa | {sum(extra_counts.values())} |",
        "",
        "## Những cặp mã bị nhầm",
        "",
        "| Nhãn đúng | Model đọc thành | Số lần | Ảnh để đối chiếu |",
        "|---|---|---:|---|",
        *confusion_rows,
        "",
        "## Kết quả theo mã",
        "",
        "| Mã | Ký hiệu thật | Đúng | Nhầm thành mã khác | Bỏ sót | Phát hiện thừa |",
        "|---|---:|---:|---:|---:|---:|",
        *class_rows,
        "",
        f"Độ phủ các nhãn cần bổ sung: {rare_summary}. Một mẫu đúng chưa đủ để kết luận model nhận diện ổn định cho mã đó.",
        "",
        "## Kết quả từng ảnh",
        "",
        "| Ảnh | Nhãn chuẩn | Dự đoán | Ghi chú |",
        "|---|---|---|---|",
        *image_rows,
        "",
        "## Phạm vi của kết quả",
        "",
        "Đây là lần chạy lại model trên tập Test đang được đánh dấu trong dự án, với ảnh gốc và nhãn hiện tại. "
        "Phiên bản v8 cũng báo có 46 ảnh test, nhưng chưa đối chiếu được ID từng ảnh với bản xuất v8 "
        "hoặc kiểm tra ảnh gần trùng với tập huấn luyện. Kết quả chưa đo luồng camera và xử lý ảnh trên điện thoại.",
        "",
        "## Thu thêm ảnh để đánh giá lại",
        "",
        "- Để ảnh chụp mới ở thư mục riêng `fresh-holdout/`. Chụp từ sản phẩm thật, ghi mã đã đọc bằng mắt và đánh dấu từng ký hiệu trong ảnh.",
        "- Ưu tiên LDPE, ALU và 84 C/PAP vì có nhiều lượt bỏ sót trong lần chạy này. Bổ sung 92 và 93 (chưa có mẫu), cùng 00 và 23 (mỗi mã chỉ có một mẫu).",
        "- Khi gặp nhãn 90-C-ALU, giữ nguyên chữ nhìn thấy trên bao bì và kiểm tra cách gán nhãn trong dự án trước khi gộp với nhãn khác.",
        "- Giữ ảnh cùng sản phẩm hoặc ảnh gần trùng trong cùng một tập. Ảnh đã dành để chấm điểm nên được giữ ngoài tập huấn luyện của mọi model được so sánh.",
        "- Nếu giảng viên chấm theo ảnh, dùng tỷ lệ ảnh đúng toàn bộ. Nếu chấm theo từng ký hiệu, dùng số ký hiệu đúng chia tổng ký hiệu thật. Ghi rõ chỉ số khi đối chiếu mốc 70%.",
        "",
    ]
    args.report.write_text("\n".join(report), encoding="utf-8")
    print(f"Correct: {num_correct}/{num_objects} symbols; {images_ok}/{num_images} exact images.")
    print(f"Confusion pairs: {len(confusions)}; missed: {sum(missing_counts.values())}; extra: {sum(extra_counts.values())}.")


if __name__ == "__main__":
    main()
