let model;
self.onmessage = async ({ data: { name, mood } }) => {
  try {
    if (!model) {
      const { pipeline, env } =
        await import("https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js");
      env.allowLocalModels = false;
      env.backends.onnx.wasm.numThreads = 1;
      model = await pipeline("text2text-generation", "Xenova/flan-t5-small", {
        progress_callback: (e) => {
          if (e.status === "progress" && e.file.endsWith(".onnx"))
            postMessage({
              progress:
                "Loading " +
                (e.file.includes("encoder") ? "first" : "second") +
                " model file · " +
                Math.round(e.progress) +
                "%",
            });
        },
      });
    }
    postMessage({ progress: "Pip is choosing a photo subject…" });
    const park = /park|creek|esplanade/i.test(name);
    const choices = park
      ? [
          "bark",
          "branches",
          "leaves",
          "shadows",
          "stones",
          "grass",
          "sky",
          "light",
        ]
      : mood === "Hungry"
        ? ["lettering", "colors", "patterns", "reflections", "windows", "signs"]
        : [
            "shadows",
            "reflections",
            "colors",
            "lines",
            "lettering",
            "windows",
            "textures",
            "patterns",
          ];
    async function choose(options, goal) {
      const pool = options.slice();
      for (let n = pool.length - 1; n > 0; n--) {
        let j = Math.floor(Math.random() * (n + 1));
        [pool[n], pool[j]] = [pool[j], pool[n]];
      }
      // Constrain the decoder to the four offered labels, then sample by score.
      const labels = ["A", "B", "C", "D"];
      const prompt =
        "For a " +
        mood +
        " photo walk at " +
        name +
        ", " +
        goal +
        "?\n" +
        labels.map((x, j) => x + ") " + pool[j]).join("\n") +
        "\nAnswer:";
      const ids = labels.map((x) =>
        Number(model.tokenizer(x).input_ids.data[0]),
      );
      const input = model.tokenizer(prompt);
      let scores;
      await model.model.generate(input.input_ids, { max_new_tokens: 1 }, [
        (_, logits) => {
          scores = ids.map((id) => Number(logits.data[id]));
        },
      ]);
      if (!scores?.every(Number.isFinite)) throw Error("Missing model scores");
      const weights = scores.map((x) => Math.exp(x - Math.max(...scores)));
      let pick = Math.random() * weights.reduce((a, b) => a + b);
      return pool[weights.findIndex((w) => (pick -= w) <= 0)];
    }
    const subject = await choose(choices, "what should I photograph");
    if (!subject) throw Error();
    const technique = await choose(
      ["contrast", "scale", "framing", "symmetry"],
      "which technique should I use to photograph " + subject,
    );
    postMessage({ result: { subject, technique } });
  } catch {
    postMessage({ error: true });
  }
};
