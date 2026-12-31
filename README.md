<h1 align="center"><img src="extension/icons/48.png" width="36" height="36" align="absmiddle" alt=""> ひびやすみ</h1>

<p align="center"><strong>スクロールするたび、画面にひび。ひと休みで、元どおり。</strong></p>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/light.png">
    <img src="docs/preview.gif" width="728" alt="湖の風景にひびが増え、画面が曇り、休むと透明に戻る様子">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/cre82525/hibiyasumi/releases/download/v1.0.0/Hibiyasumi.zip"><img src="docs/download.svg" width="266" height="52" alt="ひびやすみ v1.0.0 を無料でダウンロード（ZIP）"></a>
</p>
<p align="center">
  PC版 Chrome 112 以降　·　無料　·　約54 KB<br>
  <a href="https://github.com/cre82525/hibiyasumi/releases/tag/v1.0.0">配布ページ</a>　／　<a href="https://github.com/cre82525/hibiyasumi/releases/download/v1.0.0/Hibiyasumi.mp4">紹介動画を保存（15秒・無音）</a>　／　<a href="PRIVACY.md">プライバシー</a>
</p>

「あとひとつだけ」と、つい次の投稿まで見てしまう。そんなときに、画面のひびが休憩の合図になります。

クリックした場所からガラスのようなひびが走り、スクロールでもひびが増えます。操作を続けるとだんだん画面が曇り、手を休めると古いひびから消えていきます。

**X · YouTube · Instagram · TikTok · Threads · Reddit** に対応しています。

> **まずは試してみる**<br>
> [Hibiyasumi.zip](https://github.com/cre82525/hibiyasumi/releases/download/v1.0.0/Hibiyasumi.zip) を展開し、**体験版.html** を開いてください。拡張機能を入れる前に、湖の絵をクリックしたりスクロールしたりして試せます。「自動で試す」でも再生できます。体験版は約10秒でひびが消えます。上のプレビューは体験版の早送りです。

## Chrome に入れる

1. [配布用 ZIP](https://github.com/cre82525/hibiyasumi/releases/download/v1.0.0/Hibiyasumi.zip) をダウンロードし、すべて展開します。展開先の **Hibiyasumi** フォルダーを、使い続ける場所に置きます。
2. Chrome のアドレスバーに `chrome://extensions/` と入力し、右上の **デベロッパー モード** をオンにします。
3. **パッケージ化されていない拡張機能を読み込む** を押し、下の図の ★ が付いたフォルダーを選びます。
4. すでに開いている対象サイトを一度再読み込みします。ツールバーのパズルのアイコンから「ひびやすみ」を固定すると設定をすぐに開けます。

```text
展開した場所
├─ Hibiyasumi/       ★ このフォルダーを選択
│  ├─ manifest.json
│  ├─ icons/
│  └─ …
├─ 体験版.html        ← インストール前に試すならこちら
└─ 使い方.txt
```

GitHub から手動で導入する版です。内容と対象サイトを確認してから読み込んでください。利用中は ★ のフォルダーを移動・削除しないでください。

## 自分のペースに合わせる

<img align="right" src="archive/settings.png" width="258" alt="ひびやすみの設定パネル。湖の絵の下に強さ、時間、サイトごとのスイッチが並ぶ">

Chrome のツールバーから青いアイコンを押すと、設定が開きます。湖の絵をクリックすると、選んだ強さをその場で試せます。

- **強さ**　弱め・ふつう・強めの3段階。初期設定は「ふつう」です。
- **消えるまでの時間**　15〜180秒。初期設定ではひびが入ってから60秒で消えます。
- **対象サイト**　最初は6サイトすべてがオンです。仕事に使うサイトだけ外すこともできます。

**すぐに画面を戻すには** <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd>、または「今すぐひびを消す」を押します。対象タブのひびが一度に消えます。

ひびが重なっても、下にあるボタンやリンクは押せます。画面が見づらくなったら、先にひびを消してください。

<br clear="right">

<details>
<summary><strong>ひびの増え方を静止画で見る</strong></summary>

同じサンプルページで、実際の拡張機能を有効にして撮影しました。

| クリック3回 | クリック11回 |
| --- | --- |
| [![湖の上に3か所のひび](docs/light.png)](docs/light.png) | [![ひびが重なり画面が曇った状態](docs/dense.png)](docs/dense.png) |

</details>

## よくある質問

<details>
<summary><strong>ひびが出ないときは？</strong></summary>

拡張機能と対象サイトの両方がオンになっているか確認し、対象のタブを再読み込みしてください。YouTube Studio、YouTube Music、他のページに埋め込まれた動画は対象外です。全画面動画やダイアログには重ならない場合があります。

</details>

<details>
<summary><strong>ショートカットを変更するには？</strong></summary>

`chrome://extensions/shortcuts` で「ひびやすみ」のキーを設定できます。Mac ではこの画面で現在の割り当てを確認してください。

</details>

<details>
<summary><strong>対象サイトへのアクセスは何に使う？</strong></summary>

クリックやスクロールに応じてページの上にひびを表示するために使います。処理は端末内で完結します。投稿や入力内容を記録せず、外部への送信や広告、アクセス解析もありません。[保存する情報と消し方](PRIVACY.md)

</details>

<details>
<summary><strong>更新・一時停止・削除の方法は？</strong></summary>

- 手動版は自動更新されません。更新時は [Releases](https://github.com/cre82525/hibiyasumi/releases) から新しい配布用 ZIP を取得します。読み込んだフォルダーの中身を最新版に置き換え、`chrome://extensions/` で拡張機能の再読み込みボタンを押し、対象ページも更新します。
- 一時停止は設定パネル右上のスイッチでできます。
- 削除は `chrome://extensions/` で「ひびやすみ」の「削除」を選択し、対象のページを再読み込みしてください。

</details>

<details>
<summary><strong>ソースコードから試す・配布版を再作成する</strong></summary>

このリポジトリをクローンした場合や GitHub の「Code → Download ZIP」で取得した場合は、展開後の `extension/` が読み込み先です。Manifest V3 のソースと素材が入っています。

`design/` は体験版と説明書の原稿、`test/` は動作確認と収録のスクリプト、`archive/` は v1.0.0 の配布ファイルです。[SHA-256 一覧](archive/SHA256SUMS)

Node.js と Python 3 を使い、リポジトリのルートで実行します。出力先の `deliver` には新しいディレクトリを指定してください。

```sh
node design/pack.cjs deliver
python test/package.py deliver
```

体験版と説明書を含む ZIP が作成されます。更新日時によって ZIP のハッシュが変わるため、再作成時は展開後のファイルで一致を確認してください。

Playwright と対応する Chromium がある環境では、次のコマンドで拡張機能と体験版をテストできます。拡張機能のテストはオフラインのサンプルページを使います。

```sh
node test/check.cjs deliver/Hibiyasumi
node test/demo.cjs
```

</details>
