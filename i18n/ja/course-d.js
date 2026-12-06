(function(){var I=window.CLF_I18N=window.CLF_I18N||{};var L=I.ja=I.ja||{};['q','course','lessons','glossary','services','domains','ui'].forEach(function(k){L[k]=L[k]||{};});
L.course["3-1"]={title:"オブジェクト、ファイル、ブロック: ストレージタイプの選択と Amazon S3 のパフォーマンス最適化",goals:["オブジェクトストレージ、ファイルストレージ、ブロックストレージを区別し、それぞれのパフォーマンス特性を理解する","問題文の要件から Amazon S3、Amazon EBS、Amazon EFS、Amazon FSx を正しく選べる","S3 のパフォーマンスを高める手法（プレフィックス、マルチパートアップロード、バイト範囲フェッチ、Transfer Acceleration、S3 Express One Zone）を知る","自動で伸縮するストレージサービスと、事前にプロビジョニングが必要なサービスを見分けられる"],html:`
<h3>3 種類のストレージ: オブジェクト、ファイル、ブロック</h3>
<p>CLF-C02 では「S3 はオブジェクト、EBS はブロック、EFS はファイル」と覚えるだけで十分でした。SAA-C03 では、レイテンシー、スループット、同時にアクセスするマシンの数、プロトコルなどの要件とともにワークロードが示され、それを満たすストレージタイプ<b>と構成</b>を選ぶ必要があります。</p>
<table><tr><th>タイプ</th><th>データへのアクセス方法</th><th>AWS サービス</th><th>向いている用途</th></tr>
<tr><td><b>ブロック</b></td><td>ブロックに分割された生のディスクで、OS が自分でフォーマットします（ext4、NTFS）。レイテンシーが最も低く、ブロック単位で変更できます</td><td>Amazon EBS、インスタンスストア</td><td>ブートボリューム、EC2 上の自己管理データベース、高い IOPS が必要なアプリケーション</td></tr>
<tr><td><b>ファイル</b></td><td>ネットワークプロトコル（NFS、SMB）で共有するディレクトリツリーで、ファイルロックがあり、複数のマシンが同時にマウントできます</td><td>Amazon EFS、Amazon FSx</td><td>共有フォルダ、CMS、ホームディレクトリ、HPC</td></tr>
<tr><td><b>オブジェクト</b></td><td>各オブジェクト = データ + メタデータ + キーで、HTTP API でアクセスします。部分的な更新はできず、オブジェクト全体を書き直します</td><td>Amazon S3</td><td>画像、動画、バックアップ、ログ、データレイク、静的ウェブサイト</td></tr></table>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p><b>ブロック</b>は 1 台のマシン専用に取り付けたハードディスクです。最も速いものの、（ほぼ）1 台だけが使います。<b>ファイル</b>はオフィス全体の共有ネットワークドライブで、誰でも同じフォルダを開けます。<b>オブジェクト</b>は巨大な荷物預かり所です。番号札と一緒に荷物を預け、その番号で荷物をまるごと受け取ります。容量は事実上無制限ですが、「その場で修正」はできません。</p>
</div>

<h3>要件を読んでサービスを選ぶ</h3>
<table><tr><th>問題文のキーワード</th><th>選ぶもの</th></tr>
<tr><td>複数の AZ にある多数の Linux EC2 が 1 つのディレクトリを読み書き、POSIX、NFS</td><td>Amazon EFS</td></tr>
<tr><td>Windows、SMB、Active Directory、NTFS、DFS</td><td>Amazon FSx for Windows File Server</td></tr>
<tr><td>HPC、機械学習、並列ファイルシステムが必要、ミリ秒未満のレイテンシー</td><td>Amazon FSx for Lustre</td></tr>
<tr><td>1 台の EC2 用のディスク、安定した IOPS が必要なデータベース</td><td>Amazon EBS（gp3、io2 Block Express）</td></tr>
<tr><td>一時データ、キャッシュ、スクラッチ、非常に高い IOPS、失われても問題ない</td><td>インスタンスストア</td></tr>
<tr><td>無制限に保存、HTTP でアクセス、静的コンテンツ、データレイク、低コスト</td><td>Amazon S3</td></tr></table>
<p>次の 2 つのレッスンでは EBS（レッスン 3-2）と EFS/FSx（レッスン 3-3）を詳しく扱います。このレッスンの残りは S3 についてです。</p>

<h3>S3 のスケール方法: プレフィックスごとのリクエストレート</h3>
<p>S3 では容量やスループットを事前にプロビジョニングする必要はありません。S3 のパフォーマンスは<b>プレフィックス</b>（キーの先頭部分。例: <code>images/2026/</code>）ごとに決まります。現在のドキュメントによると、S3 は<b>パーティション分割されたプレフィックスごとに 1 秒あたり少なくとも 3,500 件の PUT/COPY/POST/DELETE リクエスト、または 11,000 件の GET/HEAD リクエスト</b>をサポートし、トラフィックが増えると自動的にさらにスケールします。</p>
<p>上限はプレフィックスごとに適用されるため、合計スループットを高めるには<b>リクエストを多数のプレフィックスに分散</b>します。たとえば 10 個のプレフィックスから並列に読み取れば、読み取り速度はおよそ 10 倍になります。S3 のパーティション分割は段階的に行われ、その間は <code>503 Slow Down</code> エラーが返ることがあるため、エクスポネンシャルバックオフで再試行します。</p>
<p>S3 は<b>強力な書き込み後の読み取り整合性</b>を提供します。PUT が成功した後の GET では、常に新しいデータが返されます。設計に「同期待ち」の層を追加する必要はありません。</p>

<h3>大きなファイルのアップロード: マルチパートアップロード</h3>
<p><b>マルチパートアップロード</b>はオブジェクトを複数のパートに分割して並列にアップロードし、S3 がそれらを結合します。並列処理により高速になり、ネットワークが切れても失敗したパートだけを再送すればよいという利点があります。</p>
<ul>
<li>AWS は、オブジェクトが約 <b>100 MB</b> に達したらマルチパートアップロードの使用を検討するよう推奨しています。</li>
<li>各パートは <b>5 MiB～5 GiB</b>、最大 <b>10,000 パート</b>です。現在のオブジェクトの最大サイズは <b>48.8 TiB</b> です。</li>
<li>ライフサイクルルール <i>AbortIncompleteMultipartUpload</i> を設定し、途中で止まったアップロードを削除します（残ったパートにも料金がかかります）。</li>
</ul>

<h3>高速ダウンロード: バイト範囲フェッチとキャッシュ</h3>
<p><b>バイト範囲フェッチ</b>: <code>Range</code> ヘッダーを使い、1 つのオブジェクトの複数の範囲を並列にダウンロードしたり、必要な部分だけ（たとえばファイルのヘッダーを含む先頭 1 MB）を取得したりします。マルチパートアップロードの「ダウンロード版」です。</p>
<p>同じコンテンツが何度も読まれる場合は、すべてのリクエストに S3 が応答する必要はありません。前段に <b>Amazon CloudFront</b> を置いてエッジロケーションでキャッシュする（グローバルなユーザー向け）か、アプリケーションが繰り返し読む小さなデータには <b>Amazon ElastiCache</b> を使います。</p>

<h3>遠隔地からのアップロード: S3 Transfer Acceleration</h3>
<p><b>S3 Transfer Acceleration</b> はバケット単位で有効にする機能です。ユーザーは最寄りの CloudFront エッジロケーションにデータを送り、データはそこからパブリックインターネットではなく AWS のプライベートネットワークを通ってバケットに届きます。<b>世界中のユーザーが 1 つの中央バケットにアップロードする</b>場合や、GB～TB 単位のデータを大陸間で頻繁に転送する場合に使います。</p>
<div class="flow"><span>ヨーロッパのユーザー</span><span>最寄りのエッジロケーション</span><span>AWS バックボーンネットワーク</span><span>シンガポールのバケット</span></div>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p><b>CloudFront</b> は<i>配信</i>（ダウンロード、キャッシュあり）を高速化します。<b>Transfer Acceleration</b> は 1 つのバケットへの長距離の<i>アップロード/転送</i>を高速化し、キャッシュはしません。「世界中のユーザーによる大きなファイルのアップロードが遅い」という問題なら、CloudFront ではなく Transfer Acceleration（多くの場合マルチパートアップロードと組み合わせる）を選びます。</p>
</div>

<h3>最も低いレイテンシー: S3 Express One Zone</h3>
<p><b>S3 Express One Zone</b> は高性能なストレージクラスで、データを<b>選択した 1 つの AZ</b>（ディレクトリバケット内）に保存し、<b>1 桁ミリ秒</b>の安定したレイテンシーを実現します。コンピューティング（EC2、EKS、EMR、SageMaker AI）が同じ AZ にあり、非常に多くの小さなオブジェクトを高速に読み書きする必要がある場合（ML トレーニング、インタラクティブ分析）に使います。その代わりデータは別の AZ に複製されないため、再作成できるデータや、元のコピーが S3 Standard にあるデータだけを置きます。</p>

<h3>需要に応じて自動で拡張するサービスは?</h3>
<table><tr><th>サービス</th><th>容量</th><th>パフォーマンス</th></tr>
<tr><td>Amazon S3</td><td>無制限、プロビジョニング不要</td><td>プレフィックスごとに自動スケール</td></tr>
<tr><td>Amazon EFS</td><td>ファイルに応じて自動で伸縮</td><td>Elastic スループットが自動スケール</td></tr>
<tr><td>Amazon EBS</td><td>サイズを選ぶ必要があり、Elastic Volumes で拡張できるが縮小はできない</td><td>ボリュームタイプに応じて IOPS/スループットを選ぶ</td></tr>
<tr><td>Amazon FSx</td><td>ストレージ容量とスループットキャパシティを選ぶ（後から拡張可能）</td><td>選んだ構成に従う</td></tr></table>
<p>問題文に「データの増加が予測できない」「容量を管理したくない」（scale to accommodate future needs）とあれば、S3 か EFS を優先します。</p>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon のプラットフォームでは、数千のパートナーベーカリーが商品の写真や動画をアップロードします。Minh はすべてを S3 に <code>&lt;ベーカリーID&gt;/&lt;年&gt;/…</code> という形式のキーで保存しているため、リクエストは自然に多数のプレフィックスへ分散されます。長い動画はアプリがマルチパートアップロードで送り、ヨーロッパのベーカリーは Transfer Acceleration エンドポイントを使います。顧客は CloudFront 経由で写真を見るため、バケットが応答するのはほぼキャッシュの有効期限が切れたときだけです。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「shared file system」「multiple EC2 instances across AZs」、Linux → <b>EFS</b>。Windows/SMB → <b>FSx for Windows File Server</b>。</li>
<li>「upload large files from around the world to one bucket」→ <b>S3 Transfer Acceleration</b> + マルチパートアップロード。</li>
<li>「thousands of requests per second to S3」→ キーを<b>多数のプレフィックス</b>に分散。</li>
<li>「single-digit millisecond object access, same AZ as compute」→ <b>S3 Express One Zone</b>。</li>
<li>「unpredictable growth, no capacity planning」→ <b>S3</b>（オブジェクト）または <b>EFS</b>（ファイル）。</li>
</ul></div>
`,summary:["ブロック（EBS、インスタンスストア）は 1 台のマシンで最も低いレイテンシーを実現し、ファイル（EFS、FSx）は複数のマシンで共有し、オブジェクト（S3）は API 経由で事実上無制限に保存します。","S3 はプレフィックスごとにスケールします。パーティション分割されたプレフィックスごとに 1 秒あたり少なくとも 3,500 件の書き込みまたは 11,000 件の読み取りリクエストです。スループットを高めるにはキーを多数のプレフィックスに分散します。","マルチパートアップロード（約 100 MB 以上で推奨、パートは 5 MiB～5 GiB、最大 10,000 パート）とバイト範囲フェッチにより、並列転送とパート単位の再試行ができます。","Transfer Acceleration はエッジロケーション経由で長距離のアップロードを高速化し、CloudFront は配信を高速化してキャッシュします。","S3 Express One Zone: 1 つの AZ 内で 1 桁ミリ秒のレイテンシー。コンピューティングの近くに配置します。","S3 と EFS は自動で伸縮し、EBS と FSx はサイズ/パフォーマンスを選ぶ必要があります（後から拡張可能）。"],terms:[["object storage","オブジェクトストレージ（S3）"],["block storage","ブロックストレージ（EBS、インスタンスストア）"],["file storage","共有ファイルストレージ（EFS、FSx）"],["prefix","S3 のキーの先頭部分。S3 がリクエストをスケールする単位"],["multipart upload","複数のパートを並列にアップロードすること"],["byte-range fetch","オブジェクトのバイト範囲を取得すること"],["S3 Transfer Acceleration","エッジロケーション経由でバケットへの長距離転送を高速化"],["S3 Express One Zone","1 つの AZ に保存し、1 桁ミリ秒のレイテンシーを実現するストレージクラス"],["strong read-after-write consistency","書き込み直後の読み取りで常に新しいデータが返ること"],["throughput","スループット（MB/秒）"]]};
L.course["3-2"]={title:"Amazon EBS とインスタンスストア: IOPS とスループットでボリュームを選ぶ",goals:["IOPS とスループットを区別し、どのワークロードにどちらが必要かを理解する","EBS ボリュームタイプ（gp3、gp2、io2 Block Express、io1、st1、sc1）を正しく選べる","インスタンスストアを使うべき場面と、データ消失のリスクを理解する","設計上の制約（単一 AZ、マルチアタッチ、EBS 最適化、Elastic Volumes）を理解する"],html:`
<h3>IOPS とスループット: 2 つの異なる指標</h3>
<p><b>IOPS</b>（input/output operations per second）は 1 秒あたりの読み取り/書き込み操作の回数です。小さくランダムな操作が非常に多いトランザクションワークロード（OLTP データベース）で重要です。<b>スループット</b>（MiB/秒）は 1 秒あたりに転送されるデータ量です。大きなブロックをシーケンシャルに読み書きするワークロード（ビッグデータ、ログ、データウェアハウス）で重要です。</p>
<p>AWS は EBS をまさにこの 2 つのグループに分けています。<b>SSD</b> ボリュームはトランザクションワークロード向けに最適化され、主な指標は IOPS です。<b>HDD</b> ボリュームは大規模なストリーミングワークロード向けに最適化され、主な指標はスループットです。</p>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>IOPS は配達員が 1 時間に配達に出る回数、スループットは 1 時間に配達できる荷物の総重量のようなものです。小さな封筒を千通届けるには多くの回数（IOPS）が必要です。巨大な荷物を数個運ぶには大型トラック（スループット）が必要です。</p>
</div>

<h3>EBS ボリュームタイプ</h3>
<table><tr><th>タイプ</th><th>ボリュームあたりの最大パフォーマンス</th><th>使う場面</th></tr>
<tr><td><b>gp3</b>（汎用 SSD）</td><td>80,000 IOPS、2,000 MiB/秒、1 GiB～64 TiB</td><td>ほとんどのワークロードのデフォルト: ブート、開発/テスト、中規模データベース</td></tr>
<tr><td><b>gp2</b>（旧世代）</td><td>16,000 IOPS、250 MiB/秒</td><td>既存システム。IOPS はサイズに依存</td></tr>
<tr><td><b>io2 Block Express</b>（プロビジョンド IOPS SSD）</td><td>256,000 IOPS、4,000 MiB/秒、4 GiB～64 TiB</td><td>安定したミリ秒未満のレイテンシーと 99.999% の耐久性が必要な重要データベース</td></tr>
<tr><td><b>io1</b></td><td>64,000 IOPS、1,000 MiB/秒</td><td>io2 の旧世代</td></tr>
<tr><td><b>st1</b>（スループット最適化 HDD）</td><td>500 MiB/秒、500 IOPS</td><td>ビッグデータ、データウェアハウス、ログ処理: シーケンシャル読み取り、頻繁なアクセス</td></tr>
<tr><td><b>sc1</b>（Cold HDD）</td><td>250 MiB/秒、250 IOPS</td><td>アクセス頻度が低く、最も低いストレージ料金が必要なデータ</td></tr></table>
<p>HDD ボリューム（st1、sc1）は<b>ブートボリュームとして使えず</b>、サイズは 125 GiB～16 TiB です。</p>

<h3>gp3 と gp2: パフォーマンスと容量の分離</h3>
<p><b>gp3</b> は、<b>サイズに関係なく</b>、ストレージ料金に含まれる <b>3,000 IOPS と 125 MiB/秒</b>のベースラインを常に持ちます。それ以上が必要なら、容量とは独立して IOPS とスループットを追加購入します。</p>
<p><b>gp2</b> では IOPS が容量に連動し、<b>1 GiB あたり 3 IOPS</b> です。小さなボリュームはバーストクレジットを使って一時的に 3,000 IOPS まで上がります。gp2 でより多くの IOPS を得るには、容量が不要でもサイズを増やすしかありません。そのため「容量を増やさずに、最もコスト効率よくパフォーマンスを上げる」という問題の答えは、たいてい <b>gp2 から gp3 への移行</b>です。</p>
<p>現在の EBS ドキュメントには、実際に使用した容量分だけ課金される <b>Adaptive Volumes</b>（gp3a、io2a）も記載されています。新しい機能なので要点を押さえておけば十分で、試験問題は主に gp3、io2、st1、sc1 を中心に出題されます。</p>

<h3>プロビジョンド IOPS: io2 が本当に必要なとき</h3>
<p>問題文に次のいずれかのシグナルがあれば <b>io2 Block Express</b> を選びます: 1 つのボリュームで <b>80,000 IOPS 超</b>または 2,000 MiB/秒超が必要、<b>安定したミリ秒未満</b>のレイテンシーが必要、重要なデータベース（SAP HANA、Oracle、SQL Server）が持続的な IOPS を必要とする、より高いボリューム耐久性が必要。256,000 IOPS は <b>Nitro</b> インスタンスでのみ達成できます。</p>
<p>購入した IOPS をすべて使うには、インスタンスが <b>EBS 最適化</b>（EBS への専用帯域幅を持つ）である必要があり、インスタンスタイプ自体にも IOPS/スループットの上限があります。非常に高速なボリュームを小さなインスタンスにアタッチしても、インスタンス側で頭打ちになります。</p>

<h3>インスタンスストア: 最も速いが一時的</h3>
<p><b>インスタンスストア</b>はインスタンスを実行するホストコンピューターに物理的に接続されたディスクで、非常に高い IOPS と非常に低いレイテンシーを<b>追加料金なし</b>（インスタンス料金に含まれる）で提供します。一部のインスタンスタイプにのみ搭載されています。</p>
<p>インスタンスストアのデータは<b>再起動しても保持されます</b>が、<b>インスタンスを停止、休止、終了すると失われます</b>（基盤となるディスクが故障した場合も同様）。そのため、バッファ、キャッシュ、スクラッチ、一時データ、または別の場所に複製されているデータ（たとえば分散クラスターの各ノード）にのみ使います。</p>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「再作成できる一時データのために非常に高い IOPS が必要」とあれば、インスタンスストアが最も安くて速い答えです。しかし「インスタンスを停止してもデータが残る必要がある」と追加されていれば、インスタンスストアは即座に不正解で、EBS を使う必要があります。</p>
</div>

<h3>EBS の設計上の制約</h3>
<ul>
<li><b>単一 AZ</b>: ボリュームは同じ AZ 内のインスタンスにしかアタッチできません。別の AZ に移すには、スナップショットを作成し、そこから新しいボリュームを作成します。（現在のドキュメントには、gp3 と io2 向けに 2 つ目の AZ へ同期的に複製するマルチ AZ ボリュームのオプションもあります。）</li>
<li><b>マルチアタッチ</b>: 複数のインスタンスに同時にアタッチできるのは<b>プロビジョンド IOPS</b> ボリューム（io1、io2）のみで、<b>同じ AZ 内</b>の最大 16 台の Nitro インスタンスまでです。同時書き込みはアプリケーション自身が管理する必要があります（クラスター対応）。これは「共有ファイルシステム」ではありません。ファイルを共有するなら EFS/FSx を使います。</li>
<li><b>Elastic Volumes</b>: 使用中のボリュームのサイズ拡張、タイプ変更、IOPS/スループット変更をダウンタイムなしで行えます。サイズの縮小はできません。</li>
<li><b>RAID 0</b> は複数のボリュームをまとめて、1 つのボリュームのパフォーマンス上限を超えます（その代わり、1 つのボリュームが故障するとアレイ全体が失われます）。</li>
</ul>

<h3>スナップショットと初期化時のパフォーマンス</h3>
<p>スナップショットは S3 に増分（変更部分のみ）で保存されます。スナップショットから作成したボリュームはデータが徐々に読み込まれる（遅延読み込み）ため、各ブロックの最初の読み取りが遅くなることがあります。すぐにフルパフォーマンスが必要な場合（たとえばスケール時や復元時に環境を再構築するとき）は、そのスナップショットで <b>高速スナップショット復元</b>（Fast Snapshot Restore）を有効にします。</p>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon の古いレポートシステムは、500 GiB の gp2 ボリュームを使う EC2 上の自己管理 PostgreSQL で動いており、ピーク時に I/O のボトルネックが発生していました。IOPS を増やすためだけに 2 TiB へ拡張する代わりに、Minh は Elastic Volumes で gp3 に変更し（ダウンタイムなし）、9,000 IOPS を設定しました。一方、画像処理クラスターは一時ファイルを NVMe インスタンスストアに書き込みます。高速で無料、元の画像は S3 にあるので失われても問題ありません。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「sustained IOPS」「sub-millisecond latency」「mission-critical database」→ <b>io2 Block Express</b>。</li>
<li>「general purpose」「cost-effective」「increase IOPS without increasing size」→ <b>gp3</b>。</li>
<li>「large sequential」「throughput-intensive」「big data, log processing」「frequently accessed」→ <b>st1</b>。「infrequently accessed, lowest cost」→ <b>sc1</b>。</li>
<li>「temporary data」「highest IOPS」「data can be lost」→ <b>インスタンスストア</b>。</li>
<li>「attach one volume to several instances in the same AZ」→ <b>io1/io2 マルチアタッチ</b>。別の AZ やファイル共有が必要なら → <b>EFS</b>。</li>
</ul></div>
`,summary:["SSD（gp3、io2）はトランザクションワークロード向けに IOPS を最適化し、HDD（st1、sc1）はシーケンシャルワークロード向けにスループットを最適化します。HDD はブートボリュームにできません。","gp3 はサイズに関係なく 3,000 IOPS と 125 MiB/秒のベースラインを持ち、追加のパフォーマンスを容量とは独立して購入できます（最大 80,000 IOPS、2,000 MiB/秒）。gp2 は 1 GiB あたり 3 IOPS です。","io2 Block Express: 最大 256,000 IOPS、4,000 MiB/秒、ミリ秒未満のレイテンシー。重要なデータベース向けです。","インスタンスストアは無料で最も速いものの、停止、休止、終了でデータが失われます。保持されるのは再起動時のみです。","EBS は 1 つの AZ 内にあります。マルチアタッチは io1/io2 のみで、同じ AZ 内の最大 16 インスタンスです。","Elastic Volumes を使うと、ダウンタイムなしでサイズの拡張、タイプとパフォーマンスの変更ができます。サイズの縮小はできません。"],terms:[["IOPS","1 秒あたりの読み取り/書き込み操作の回数"],["throughput","スループット。1 秒あたりの MiB"],["General Purpose SSD (gp3)","パフォーマンスが容量から独立した汎用 SSD"],["Provisioned IOPS SSD (io2)","重要なデータベース向けに IOPS をプロビジョニングする SSD"],["Throughput Optimized HDD (st1)","シーケンシャルデータ向けにスループットを最適化した HDD"],["Cold HDD (sc1)","アクセス頻度の低いデータ向けの最も低コストな HDD"],["instance store","ホストに物理的に接続された一時ディスク"],["EBS Multi-Attach","1 つの io1/io2 ボリュームを同じ AZ 内の複数のインスタンスにアタッチすること"],["EBS-optimized instance","EBS への専用帯域幅を持つインスタンス"],["Elastic Volumes","使用中のボリュームのサイズ、タイプ、パフォーマンスを変更すること"]]};
L.course["3-3"]={title:"共有ファイルストレージ: Amazon EFS と Amazon FSx ファミリー",goals:["ワークロードに合わせて Amazon EFS（パフォーマンスモードとスループットモード）を正しく構成する","Amazon FSx の 4 つのファイルシステムと、それぞれを見分けるキーワードを区別する","プロトコル（NFS、SMB、Lustre、iSCSI）と OS に応じてファイルシステムを選ぶ","Amazon S3 と組み合わせて HPC や機械学習向けのファイルストレージを設計する"],html:`
<h3>共有ファイルシステムが必要になるとき</h3>
<p>ロードバランサーの背後にある Web サーバー群が共通のアップロードディレクトリを読む必要がある、分析チームが同じデータセットを開く必要がある、パスを指定してファイルを書き込むレガシーアプリケーションのコードを変更して S3 API を呼び出すようにはできない。このようなときに<b>ファイルストレージ</b>が必要になります。複数のマシンが同時にマウントでき、ディレクトリツリー、POSIX または NTFS のアクセス許可、ファイルロックを備えています。</p>
<p>AWS には 2 つのファミリーがあります。<b>Amazon EFS</b>（Linux 向けの NFS、サーバーレス、自動で伸縮）と <b>Amazon FSx</b>（おなじみの 4 つのファイルシステムを AWS が代わりに運用）です。</p>

<h3>Amazon EFS: Linux 向けのサーバーレス NFS</h3>
<ul>
<li><b>NFSv4</b> プロトコル（4.0 と 4.1）。<b>Windows を実行する EC2 はサポートされません</b>。</li>
<li><b>リージョナル</b>ファイルシステムは複数の AZ にデータを保存します（推奨）。<b>One Zone</b> は安価ですが 1 つの AZ のみです。</li>
<li>各 AZ に 1 つの<b>マウントターゲット</b>があり、異なる AZ にある EC2、ECS、EKS、Lambda がすべてマウントできます。</li>
<li>容量はファイルに応じて<b>自動で増減</b>し、事前のプロビジョニングは不要です。</li>
<li>Direct Connect や Site-to-Site VPN を介してオンプレミスからもアクセスできます。</li>
</ul>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>EFS は「ゴムひものように伸び縮みする」ネットワークドライブです。ファイルを追加すればドライブが大きくなり、削除すれば小さくなります。VPC 内のすべての Linux マシンが接続して共有できます。</p>
</div>

<h3>EFS のパフォーマンス設定</h3>
<p><b>パフォーマンスモード</b>: <i>汎用</i>（General Purpose。デフォルトで、レイテンシーが最も低い）と <i>最大 I/O</i>（Max I/O。旧世代で、レイテンシーが高い）があります。現在 AWS は<b>常に汎用を使う</b>ことを推奨しています。</p>
<p><b>スループットモード</b>によって、得られるスループットが決まります。</p>
<table><tr><th>モード</th><th>仕組み</th><th>使う場面</th></tr>
<tr><td><b>Elastic</b>（推奨、デフォルト）</td><td>需要に応じて自動で増減し、読み書きしたデータ量に対して支払う</td><td>急増する（スパイクの多い）予測しにくいワークロード</td></tr>
<tr><td><b>Provisioned</b></td><td>ストレージ容量とは関係なく、固定のスループットを設定する</td><td>要件が明確で、需要が安定している</td></tr>
<tr><td><b>Bursting</b></td><td>保存しているデータ量に比例したスループットで、バーストクレジットがある</td><td>データ量に応じてスループットを増やしたい</td></tr></table>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>データが少ないのに読み書きが多い Bursting のファイルシステムは、<b>バーストクレジットを使い果たし</b>、大幅に遅くなります。正しい対処は <b>Elastic</b>（または Provisioned）スループットへの切り替えで、「ダミーファイルを入れてサイズを大きくする」ことや最大 I/O への変更ではありません。</p>
</div>

<h3>Amazon FSx for Windows File Server</h3>
<p>AWS が運用する本物の Windows ファイルサーバーです。<b>SMB</b> プロトコル、認証のための <b>Microsoft Active Directory</b> との統合、NTFS ACL、DFS 名前空間、シャドウコピーをサポートします。シングル AZ と<b>マルチ AZ</b>（別の AZ にスタンバイのファイルサーバーを置き、自動でフェイルオーバー）があります。「共有ストレージが必要な Windows アプリケーションをリフトアンドシフトする」「SMB」「AD ユーザーのホームディレクトリ」といった問題すべての答えです。</p>

<h3>Amazon FSx for Lustre</h3>
<p><b>Lustre</b> は速度が求められるワークロード（<b>HPC、機械学習、動画処理、金融モデリング</b>）向けの並列ファイルシステムです。ミリ秒未満のレイテンシー、最大で毎秒数 TB のスループット、数百万の IOPS を実現します。POSIX 準拠なので、Linux アプリケーションはそのまま使えます。</p>
<p>よく問われるポイントは <b>S3 とのリンク</b>です。バケットにリンクすると、FSx for Lustre は S3 のオブジェクトをファイルとして表示し、読み取られたときにデータを読み込み、結果を S3 に書き戻すこともできます。設計パターン: データは長期的に S3（安価）に置き、計算が必要なときに Lustre を立ち上げて高速に処理します。</p>
<ul>
<li><b>スクラッチ</b>: 一時的な保存と短期間の処理向けです。データは複製されず、ファイルサーバーが故障すると失われます。</li>
<li><b>永続</b>: 長期保存向けです。データは複製され、故障したファイルサーバーは自動的に置き換えられます。</li>
</ul>

<h3>FSx for NetApp ONTAP と FSx for OpenZFS</h3>
<table><tr><th>ファイルシステム</th><th>プロトコル</th><th>問題文のキーワード</th></tr>
<tr><td><b>FSx for NetApp ONTAP</b></td><td>NFS、SMB、iSCSI（マルチプロトコル）</td><td>オンプレミスで NetApp を使用中、Linux と Windows の両方が同じデータにアクセスする必要がある、SnapMirror、重複排除、圧縮</td></tr>
<tr><td><b>FSx for OpenZFS</b></td><td>NFS</td><td>ZFS や Linux ファイルサーバーを使用中、非常に低いレイテンシー、スナップショット、クローンが必要</td></tr></table>
<p>ルール: 既存のストレージシステムを<b>最小限の変更</b>で AWS に移行するなら、そのシステムと同じ「ファミリー」の FSx を選びます。</p>

<h3>ファイルストレージのクイック選択表</h3>
<table><tr><th>要件</th><th>選ぶもの</th></tr>
<tr><td>Linux、NFS、複数の AZ、自動で伸縮、運用の手間が最も少ない</td><td>Amazon EFS</td></tr>
<tr><td>Windows、SMB、Active Directory</td><td>FSx for Windows File Server</td></tr>
<tr><td>HPC/ML、並列、S3 内のデータを処理</td><td>FSx for Lustre</td></tr>
<tr><td>同じデータに NFS と SMB（と iSCSI）の両方、NetApp</td><td>FSx for NetApp ONTAP</td></tr>
<tr><td>ZFS、超低レイテンシーの NFS</td><td>FSx for OpenZFS</td></tr>
<tr><td>コンテナ（ECS/EKS/Fargate）や Lambda が永続的な共有ファイルストレージを必要とする</td><td>Amazon EFS</td></tr></table>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon のコンテンツ管理ポータルは 3 つの AZ にある 6 台の Linux EC2 で動き、すべてが <code>/media</code> ディレクトリを読み書きします。祝祭シーズンごとにアクセスが急増するため、Minh は Elastic スループットのリージョナル EFS を使っています。経理部門は今も、<code>\\\\share</code> ドライブと AD でのサインインが必要な Windows ソフトウェアを使っているため、マルチ AZ の FSx for Windows File Server を使います。データサイエンスチームは S3 にある 40 TB の画像でケーキのレコメンドモデルをトレーニングします。バケットにリンクした FSx for Lustre のスクラッチファイルシステムを使い、処理が終われば削除します。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「POSIX」「NFS」「Linux instances in multiple AZs」「scales automatically」→ <b>EFS</b>。</li>
<li>「SMB」「Windows」「Active Directory」「DFS」→ <b>FSx for Windows File Server</b>。</li>
<li>「HPC」「parallel file system」「sub-millisecond」「process data in S3」→ <b>FSx for Lustre</b>。</li>
<li>「multi-protocol NFS and SMB」「NetApp」→ <b>FSx for NetApp ONTAP</b>。</li>
<li>「EFS throughput drops after burst credits are used」→ <b>Elastic スループット</b>に切り替え。</li>
</ul></div>
`,summary:["EFS: Linux 向けの NFSv4、複数の AZ にまたがるリージョナル、容量は自動で伸縮します。Windows の EC2 では使えません。","EFS: パフォーマンスモードは常に汎用を使います。スループットは、急増するワークロードには Elastic、要件が明確なら Provisioned、容量に応じたスループットにしたいなら Bursting です。","FSx for Windows File Server: SMB + Active Directory。マルチ AZ があります。","FSx for Lustre: HPC/ML 向けの並列ファイルシステムで、ミリ秒未満のレイテンシー、S3 バケットと直接リンクします。一時的な用途にはスクラッチ、長期的な用途には永続を使います。","FSx for NetApp ONTAP: NFS/SMB/iSCSI のマルチプロトコル。FSx for OpenZFS: ZFS/Linux システム向けの非常に低レイテンシーな NFS。","最小限の変更で移行するなら、現在使っているストレージシステムと同じファミリーの FSx を選びます。"],terms:[["NFS","Linux/Unix のファイル共有プロトコル"],["SMB","Windows のファイル共有プロトコル"],["mount target","各 AZ にある EFS の接続ポイント"],["Elastic throughput","需要に応じて自動で伸縮する EFS のスループット"],["Provisioned throughput","固定で設定する EFS のスループット"],["burst credits","Bursting モードで一時的に性能を上げるためのクレジット"],["parallel file system","HPC 向けの並列ファイルシステム（Lustre）"],["scratch file system","複製されない一時的な Lustre ファイルシステム"],["multi-protocol access","同じデータに NFS と SMB でアクセスすること"],["POSIX-compliant","Linux/Unix のファイル標準に準拠していること"]]};
L.course["3-4"]={title:"ハイブリッドストレージとデータ転送: Storage Gateway、DataSync、Snow Family、Transfer Family",goals:["ハイブリッドストレージのニーズに合った AWS Storage Gateway のタイプを選べる","AWS DataSync（データの移動）と Storage Gateway（オンプレミスからの継続的なアクセス）を区別する","データ量と帯域幅から、オンラインで転送すべきか、オフラインで転送すべきかを見積もれる","試験における AWS Transfer Family と AWS Snow Family の役割を理解する"],html:`
<h3>2 つの異なる課題:「共有」と「移動」</h3>
<p>自社のデータセンターを持つ企業には、通常 2 つのニーズがあります。</p>
<ul>
<li><b>ハイブリッドストレージ</b>: オンプレミスのアプリケーションは動かし続けたまま、データは AWS に置く（またはバックアップする）。継続的に機能する「橋」が必要 → <b>AWS Storage Gateway</b>。</li>
<li><b>データ転送 / 移行</b>: 大量のデータを 1 回だけ、またはスケジュールに沿って AWS にコピーする → <b>AWS DataSync</b>（オンライン）、<b>AWS Snow Family</b>（オフライン）、<b>AWS Transfer Family</b>（パートナーが SFTP でファイルを送る）。</li>
</ul>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>Storage Gateway は、自宅と市の貯水池をつなぐ蛇口のようなものです。蛇口をひねれば使えますが、水そのものは貯水池にあります。DataSync は、自宅の井戸から貯水池まで高速道路で水を運ぶタンクローリーです。Snow Family は道が狭すぎるときの方法で、水を容器に詰めて郵送します。</p>
</div>

<h3>AWS Storage Gateway: 4 種類のゲートウェイ</h3>
<p>ゲートウェイは仮想マシン（VMware ESXi、Hyper-V、KVM）、ハードウェアアプライアンス、または EC2 として動作します。オンプレミスのアプリケーションは標準的なストレージプロトコルでゲートウェイとやり取りし、データは AWS に送られます。ゲートウェイは高速アクセスのために<b>ローカルキャッシュ</b>を保持します。</p>
<table><tr><th>タイプ</th><th>オンプレミス側のプロトコル</th><th>データの保存先</th><th>使う場面</th></tr>
<tr><td><b>Amazon S3 File Gateway</b></td><td>NFS、SMB</td><td>S3 のオブジェクト（1 ファイル = 1 オブジェクト）</td><td>ファイルサーバーを S3 に置き換える、分析のためにファイルを S3 に取り込む、ファイル形式のバックアップ</td></tr>
<tr><td><b>Volume Gateway – キャッシュ型</b></td><td>iSCSI</td><td>プライマリデータは S3、よく使うデータはローカルにキャッシュ</td><td>オンプレミスのストレージを減らしつつ、よく使うデータへの高速アクセスを維持する</td></tr>
<tr><td><b>Volume Gateway – 保管型</b></td><td>iSCSI</td><td>すべてのデータをオンプレミスに置き、S3 へ非同期にスナップショット</td><td>データ全体に低レイテンシーが必要、オフサイトバックアップ</td></tr>
<tr><td><b>Tape Gateway</b></td><td>iSCSI VTL（仮想テープライブラリ）</td><td>S3、長期アーカイブは S3 Glacier</td><td>既存のバックアップソフトウェアを変えずに物理テープを置き換える</td></tr></table>
<p><b>Amazon FSx File Gateway</b>（FSx for Windows File Server 用のローカルキャッシュ）は<b>新規のお客様には提供されなくなりました</b>。古い資料ではこの名前を見かけることがあります。</p>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「既存のテープバックアップソフトウェアをそのまま使う」→ Tape Gateway。「アプリケーションが iSCSI のブロックストレージを必要とする」→ Volume Gateway。「ユーザーは SMB/NFS でファイルを開き、他のサービスが使えるようにデータを S3 オブジェクトにする必要がある」→ S3 File Gateway。この 3 つの問題はプロトコルだけが違います。</p>
</div>

<h3>AWS DataSync: オンラインのデータ転送</h3>
<p><b>DataSync</b> は、オンプレミス（NFS、SMB、HDFS、オブジェクトストレージ）、他のクラウド、AWS のストレージサービス（S3、EFS、すべての FSx）の間、および AWS サービス同士の間でファイルやオブジェクトをコピーします。</p>
<ul>
<li>オンプレミスに <b>DataSync エージェント</b>をインストールします（同じアカウント内の AWS サービス間で転送する場合、エージェントは不要です）。</li>
<li>独自のプロトコルでマルチスレッドの並列転送を行うため、自作のツールより高速です。</li>
<li>転送中のデータを自動で暗号化し、<b>常にデータの整合性を検証</b>します。</li>
<li>定期実行の<b>スケジュール</b>設定、ファイルの<b>フィルタリング</b>、業務時間中に回線を占有しないための<b>帯域幅の制限</b>ができます。</li>
<li>ファイルのメタデータとアクセス許可を保持します。</li>
</ul>
<p>簡単な比較: <b>DataSync = 移動/同期</b>（終われば完了）。<b>Storage Gateway = 常時アクセス</b>。よくあるパターン: DataSync で既存データを S3 に移行し、その後 S3 File Gateway でオンプレミスのユーザーが作業を続けられるようにします。</p>

<h3>計算する: オンラインかオフラインか?</h3>
<p>試験ではデータ量と帯域幅が示され、自分で見積もることが求められます。目安: 1 Gbps をフルに使うと 1 日あたり約 10 TB、100 Mbps なら 1 日あたり約 1 TB を転送できます。</p>
<table><tr><th>状況</th><th>選ぶもの</th></tr>
<tr><td>50 TB、1 Gbps の回線、期限 2 週間</td><td>Direct Connect またはインターネット経由の DataSync</td></tr>
<tr><td>80 TB、共有の 100 Mbps 回線、期限 1 週間</td><td>オフラインデバイス（Snowball Edge）</td></tr>
<tr><td>毎晩、数百 GB の変更分を同期</td><td>スケジュールした DataSync</td></tr>
<tr><td>安定したネットワークがない場所（船舶、鉱山、遠隔地）</td><td>Snowball Edge</td></tr></table>

<h3>AWS Snow Family</h3>
<p>試験ガイドには今も <b>AWS Snow Family</b> が記載されています。残っているデバイスは <b>AWS Snowball Edge</b> で、ストレージとコンピューティングを備えた頑丈な箱です。AWS から届いたデバイスにデータをコピーして返送すると、AWS がデータを S3 に取り込みます。構成は <b>Storage Optimized 210 TB</b> と <b>Compute Optimized</b>（接続がない環境のエッジで EC2 を実行）の 2 つです。データは常に暗号化されます。</p>
<p>実務上の注意: 現在の AWS ドキュメントには Snowball Edge は<b>新規のお客様には提供されなくなった</b>と記載されており、製品ページでは 2026 年 12 月 31 日以降、商用リージョンでのサポートを終了すると告知されています。AWS は、オンライン転送には DataSync、物理的な転送には <b>AWS Data Transfer Terminal</b>（ストレージデバイスを持ち込み、高速回線でアップロードできる物理的な拠点）、エッジコンピューティングには AWS Outposts を推奨しています。試験では、Snow Family を従来どおり<b>帯域幅に対してデータが大きすぎるときのオフライン転送</b>として理解しておきましょう。</p>

<h3>AWS Transfer Family: SFTP/FTPS/FTP/AS2 で S3 または EFS へ</h3>
<p>パートナーは <b>SFTP</b> でファイルを送ることに慣れており、変更を望んでいません。<b>AWS Transfer Family</b> は、ファイルを <b>Amazon S3</b> または <b>Amazon EFS</b> に直接保存する、フルマネージドの SFTP、FTPS、FTP、AS2 エンドポイントを提供します。ホスト名（Route 53 を使用）やユーザーアカウント（サービスマネージドまたは独自の ID プロバイダー）をそのまま維持できるため、パートナー側は何も変更する必要がありません。エンドポイントはパブリックにも VPC 内にも置けます。</p>

<h3>データの受け入れ口を保護する</h3>
<ul>
<li>DataSync と Storage Gateway は <b>VPC エンドポイント</b>をサポートしており、データがパブリックインターネットを通らないようにできます（Direct Connect/VPN と組み合わせる）。</li>
<li>VPC 内の Transfer Family エンドポイント: セキュリティグループで送信元を制限します。FTP は内部向けの VPC エンドポイントでのみ使え、インターネット向けのエンドポイントでは使えません。</li>
<li>保存先のデータは SSE-S3/SSE-KMS で暗号化し、書き込み権限は最小権限の IAM ロールで付与します。</li>
</ul>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon は、ダナンに 30 TB のファイルサーバーと 500 Mbps の回線を持つベーカリーチェーンを買収しました。Minh は DataSync エージェントをインストールし、日中は帯域幅を制限して夜間はフルスピードで転送しました。約 2 週間で完了し、データの整合性も自動で検証されました。その後、現地のスタッフは S3 File Gateway を通じて、これまでどおり <code>S:</code> ドライブを開いています。小麦粉の仕入れ先は引き続き SFTP で請求書を送っていますが、送り先は S3 に直接書き込む Transfer Family エンドポイントになりました。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「on-premises applications need NFS/SMB access to data stored in S3」「local cache」→ <b>S3 File Gateway</b>。</li>
<li>「iSCSI block volumes backed by AWS」→ <b>Volume Gateway</b>。「replace physical tapes」→ <b>Tape Gateway</b>。</li>
<li>「migrate/replicate file data online」「scheduled」「data integrity verification」→ <b>DataSync</b>。</li>
<li>「limited bandwidth」「petabytes/tens of TB within days」「no connectivity」→ <b>Snow Family（Snowball Edge）</b>。</li>
<li>「partners use SFTP, no changes on their side」→ <b>AWS Transfer Family</b>。</li>
</ul></div>
`,summary:["Storage Gateway = 常時稼働の橋: S3 File Gateway（NFS/SMB → S3 オブジェクト）、Volume Gateway（iSCSI。キャッシュ型または保管型）、Tape Gateway（VTL → S3 Glacier）。","DataSync = オンラインの転送/同期: オンプレミスのエージェント、並列、暗号化、常に整合性を検証、スケジュール設定と帯域幅の制限が可能。","データ量と帯域幅を比べます: 1 Gbps ≈ 1 日 10 TB。期限に間に合わなければ Snowball Edge でオフライン転送します。","Snowball Edge には Storage Optimized 210 TB と Compute Optimized の構成があります。現在は新規のお客様には提供されていませんが、試験範囲には含まれます。","Transfer Family はマネージドの SFTP、FTPS、FTP、AS2 を提供し、S3 または EFS に保存します。パートナー側は何も変更する必要がありません。","FSx File Gateway は新規のお客様には提供されなくなりました。"],terms:[["hybrid storage","オンプレミスとクラウドにまたがるハイブリッドストレージ"],["S3 File Gateway","NFS/SMB のファイルを S3 オブジェクトにするゲートウェイ"],["Volume Gateway","AWS に保存される iSCSI ボリュームを提供するゲートウェイ"],["cached volumes","プライマリデータは S3、よく使うデータをローカルにキャッシュ"],["stored volumes","すべてのデータをオンプレミスに置き、S3 にスナップショット"],["virtual tape library (VTL)","Tape Gateway の仮想テープライブラリ"],["DataSync agent","DataSync のためにオンプレミスのデータを読み取る仮想マシン"],["bandwidth throttling","転送時の帯域幅の制限"],["offline data transfer","物理デバイスによるデータ転送"],["SFTP","SSH 経由のファイル転送プロトコル"]]};

L.course["3-5"]={title:"高性能なコンピューティングの選択: EC2、Lambda、コンテナ、AWS Batch、Amazon EMR",goals:["ワークロードに応じて EC2 インスタンスファミリーとネットワーク機能（プレイスメントグループ、ENA、EFA）を選べる","AWS Lambda のサイズを決められる: メモリ、実行時間、同時実行数","Amazon ECS、Amazon EKS、AWS Fargate を区別し、それぞれをいつ使うかが分かる","AWS Batch と Amazon EMR が解決する課題を見分けられる","エッジのコンピューティングの選択肢を知る: Local Zones、Wavelength、Outposts、エッジ関数"],html:`
<h3>AWS のコンピューティングマップ</h3>
<table><tr><th>選択肢</th><th>お客様が管理するもの</th><th>適した用途</th></tr>
<tr><td><b>Amazon EC2</b></td><td>OS、パッチ適用、スケーリング</td><td>完全な制御、レガシーソフトウェア、独自ライセンスの持ち込み、GPU、HPC</td></tr>
<tr><td><b>ECS/EKS + EC2 上のコンテナ</b></td><td>コンテナを実行する EC2 クラスター</td><td>ホストのカスタマイズや GPU が必要なマイクロサービス、安定した負荷での最適な価格</td></tr>
<tr><td><b>AWS Fargate</b></td><td>コンテナイメージとタスク設定のみ</td><td>サーバーを管理したくないコンテナ</td></tr>
<tr><td><b>AWS Lambda</b></td><td>コードのみ</td><td>イベント駆動の処理、短時間の実行、不規則な負荷</td></tr>
<tr><td><b>AWS Batch</b></td><td>ジョブ定義とキュー</td><td>バッチジョブ、長時間の実行、即時の応答が不要な処理</td></tr>
<tr><td><b>Amazon EMR</b></td><td>クラスター設定、Spark/Hadoop のコード</td><td>オープンソースフレームワークによるビッグデータ処理</td></tr></table>
<p>「LEAST operational overhead」の問題は表の下側（サーバーレス/マネージド）が正解になりやすく、「OS の制御が必要」や「アプリケーションを変更しない」は EC2 が正解になりやすいです。</p>

<h3>EC2 インスタンスファミリー</h3>
<table><tr><th>ファミリー</th><th>例</th><th>ワークロード</th></tr>
<tr><td>汎用</td><td>M、T</td><td>CPU/メモリ/ネットワークのバランス: Web サーバー、アプリケーションサーバー、開発環境</td></tr>
<tr><td>コンピューティング最適化</td><td>C</td><td>CPU 負荷の高い処理: バッチ、動画エンコード、ゲームサーバー、科学モデリング</td></tr>
<tr><td>メモリ最適化</td><td>R、X</td><td>大規模なデータセットをメモリ内で処理: インメモリデータベース、キャッシュ、リアルタイム分析</td></tr>
<tr><td>ストレージ最適化</td><td>I、D</td><td>ローカルディスクでの非常に高いシーケンシャル読み書きや IOPS: NoSQL、データウェアハウス、HDFS</td></tr>
<tr><td>高速コンピューティング</td><td>P、G</td><td>GPU/アクセラレーター: ML のトレーニング、グラフィックスのレンダリング</td></tr>
<tr><td>HPC 最適化</td><td>Hpc</td><td>大規模シミュレーション、密結合の計算</td></tr></table>
<p><b>バースト可能（T ファミリー）</b>は CPU のベースラインを持ち、アイドル時に <b>CPU クレジット</b>を貯めてピーク時に使います。普段は負荷が低く、ときどき急増する用途に向いています。CPU 負荷が継続的に高い場合は M または C を選びます。unlimited モードの T インスタンスは、ベースラインを長時間超えると追加料金がかかるためです。</p>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>インスタンス選びは車選びに似ています。重い荷物を運ぶトラック（メモリ）、レーシングカー（コンピューティング）、専用の冷凍車（GPU）、ちょっとした用事に使う燃費の良いバイク（T）。「最高の車」はなく、仕事に合った車があるだけです。</p>
</div>

<h3>プレイスメントグループと高速ネットワーク</h3>
<table><tr><th>プレイスメントグループ</th><th>配置方法</th><th>使う場面</th></tr>
<tr><td><b>クラスター</b></td><td><b>1 つの AZ</b> 内でインスタンスを近くに配置</td><td>ノード間で低いネットワークレイテンシーと高いスループットが必要: HPC</td></tr>
<tr><td><b>パーティション</b></td><td>グループごとに別のラックに配置。<b>AZ あたり最大 7 パーティション</b></td><td>大規模な分散システム（HDFS、HBase、Cassandra）: ラックの障害は 1 つのパーティションにしか影響しない</td></tr>
<tr><td><b>分散</b></td><td>各インスタンスを別々のハードウェアに配置。<b>AZ あたり実行中のインスタンスは最大 7 つ</b></td><td>互いに分離しておくべき少数の重要なインスタンス</td></tr></table>
<p><b>拡張ネットワーキング（ENA）</b>は、対応するインスタンスで最大 100 Gbps のネットワーク速度を追加料金なしで提供します。<b>Elastic Fabric Adapter（EFA）</b>は AI/ML や HPC 向けのネットワークデバイスで、MPI アプリケーションが OS カーネルをバイパス（OS バイパス）し、ノード間を超低レイテンシーで通信できるようにします。HPC の定番構成は <b>クラスタープレイスメントグループ + EFA + FSx for Lustre</b> です。</p>

<h3>AWS Lambda のサイズ設定</h3>
<ul>
<li><b>メモリ</b>: 128 MB ～ 10,240 MB。Lambda は<b>メモリに比例して CPU を割り当てる</b>ため、CPU 負荷が高く遅い関数を直すには<b>メモリを増やします</b>。速く終わることで総コストがかえって下がることもあります。</li>
<li><b>実行時間</b>: 現在のドキュメントでは 1 回の呼び出しあたり最大 <b>30 分</b>とされています（以前の 15 分から引き上げ）。それより長い処理は → Fargate、AWS Batch、または Step Functions で分割します。</li>
<li><b>一時ストレージ /tmp</b>: 512 MB ～ 10,240 MB。</li>
<li><b>同時実行数</b>: デフォルトはリージョンあたり 1,000 の同時実行（引き上げ可能）。<i>予約済み同時実行</i>は関数に枠を確保すると同時に上限も設定します。<i>プロビジョニングされた同時実行</i>は実行環境を事前に初期化し、安定したレイテンシーが必要な API の<b>コールドスタートを減らします</b>。</li>
</ul>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>Lambda が常に「運用が最も少なく正しい」わけではありません。何時間も実行するジョブ、GPU が必要な処理、長時間の接続を維持する処理は Lambda に向きません。また、Lambda が RDS に何千もの接続を送り込む場合、問題はデータベース側にあります。<b>RDS Proxy</b> を追加します（レッスン 3-7）。メモリを増やすのではありません。</p>
</div>

<h3>コンテナ: ECS、EKS、Fargate</h3>
<p><b>Amazon ECS</b> は AWS のコンテナオーケストレーションサービスです。シンプルで、IAM、ALB、CloudWatch と深く統合されています。<b>Amazon EKS</b> はマネージド Kubernetes です。チームがすでに Kubernetes を使っている場合、オープンソースのツールや標準が必要な場合、マルチクラウドやオンプレミスで実行する場合に選びます。</p>
<p>どちらもコンテナの「実行場所」が必要です。<b>EC2</b>（ノードはお客様が管理し、価格/GPU/カスタマイズを最適化）または <b>AWS Fargate</b>（サーバーレス: 仮想マシンのクラスターをプロビジョニング、設定、スケーリングする必要がない）です。問題文に「run containers without managing servers or clusters」とあれば → Fargate。「migrate existing Kubernetes workloads with minimal changes」とあれば → EKS です。</p>

<h3>AWS Batch: バッチジョブ</h3>
<p><b>AWS Batch</b> は（コンテナとしてパッケージ化された）ジョブを<b>ジョブキュー</b>で受け付け、ジョブの数と要件に応じてコンピューティング（EC2、スポット、Fargate）を自動でプロビジョニングし、終了すると解放します。シミュレーション、レンダリング、ゲノム処理、日次のリスク分析など、<b>長時間実行され、対話型でなく、大量</b>の処理に使います。ジョブは再実行できるため、スポットインスタンスと組み合わせてコストを削減します。</p>

<h3>Amazon EMR: ビッグデータクラスター</h3>
<p><b>Amazon EMR</b> は <b>Apache Hadoop、Apache Spark</b>、Hive、Presto などを実行するマネージドクラスタープラットフォームです。問題文にこれらのフレームワーク名が出てきたとき、または「migrate on-premises Hadoop cluster」や「既存の Spark コードによるペタバイト規模の処理」とあれば EMR を選びます。</p>
<ul>
<li><b>プライマリノード</b>がクラスターを調整し、<b>コアノード</b>がタスクを実行して HDFS を保存し、<b>タスクノード</b>は計算のみを行い <b>HDFS データを保存しません</b> → スポットでの実行に最も適しています。</li>
<li>HDFS ではなく S3（EMRFS）にデータを保存すると、処理が終わったらクラスターを停止できます（一時クラスター）。</li>
<li><b>EMR Serverless</b>: クラスターを管理せずに Spark/Hive を実行できます。</li>
</ul>
<p>区別: <b>AWS Glue</b> はサーバーレスの ETL（運用がより少ない）、<b>Athena</b> は S3 上のアドホックな SQL クエリ、<b>EMR</b> はフレームワークとクラスターを制御する必要があるときに使います（レッスン 3-11）。</p>

<h3>エッジのコンピューティングと分散コンピューティング</h3>
<table><tr><th>サービス</th><th>概要</th><th>キーワード</th></tr>
<tr><td><b>CloudFront Functions</b></td><td>エッジロケーションで実行される軽量な JavaScript。ビューワーイベントのみ、毎秒数百万リクエストの規模、1 ミリ秒未満</td><td>ヘッダーの操作、リダイレクト、キャッシュキーの正規化</td></tr>
<tr><td><b>Lambda@Edge</b></td><td>Node.js/Python。ビューワーとオリジンの両方のイベントで実行でき、任意のネットワーク呼び出しと本文へのアクセスが可能</td><td>複雑な認証、コンテンツの変更、エッジでの外部サービスの呼び出し</td></tr>
<tr><td><b>AWS Local Zones</b></td><td>コンピューティングとストレージを大規模な人口・産業の中心地の近くに配置</td><td>特定の都市のユーザー向けの非常に低いレイテンシー</td></tr>
<tr><td><b>AWS Wavelength</b></td><td>通信事業者のネットワークのエッジに配置された AWS のコンピューティング/ストレージ</td><td>通信事業者のネットワーク（5G）経由で超低レイテンシーが必要なモバイルアプリケーション</td></tr>
<tr><td><b>AWS Outposts</b></td><td>お客様のデータセンターに配置される AWS インフラストラクチャ</td><td>ローカルでの処理、ローカルでのデータ保存</td></tr></table>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>ケーキ注文 API は ECS と Fargate でコンテナを実行しています。サムネイル作成関数は Lambda で、当初は 512 MB で 8 秒かかっていましたが、Minh が 2,048 MB に増やすと 2 秒になり、料金はほとんど変わりませんでした。毎晩、店舗ごとの材料需要を予測する 20,000 件のジョブがスポットを使った AWS Batch で実行されます。データチームには既存の Spark コードがあるため EMR で実行し、タスクノードはスポット、データは S3 に置いています。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「tightly coupled HPC」「low-latency node-to-node」→ <b>クラスタープレイスメントグループ + EFA</b>。</li>
<li>「Lambda function is CPU-bound and slow」→ <b>メモリを増やす</b>。「cold start latency」→ <b>プロビジョニングされた同時実行</b>。</li>
<li>「containers」「no servers to manage」→ <b>Fargate</b>。「Kubernetes」→ <b>EKS</b>。</li>
<li>「batch jobs」「queue」「long-running, non-interactive」→ <b>AWS Batch</b>。</li>
<li>「Hadoop」「Spark」「Hive」→ <b>Amazon EMR</b>。</li>
<li>「single-digit millisecond latency for users in a specific metro」→ <b>Local Zones</b>。「mobile carrier network」→ <b>Wavelength</b>。</li>
</ul></div>
`,summary:["ボトルネックになるリソースでインスタンスファミリーを選びます。CPU なら C、メモリなら R/X、ローカルディスクなら I/D、GPU なら P/G、普段は低負荷でときどき急増するなら T です。","低いネットワークレイテンシーにはクラスタープレイスメントグループ（1 つの AZ）、分散システムにはパーティション（AZ あたり最大 7 パーティション）、少数の重要なインスタンスには分散（AZ あたり最大 7 インスタンス）。HPC/MPI には EFA。","Lambda: メモリは 128～10,240 MB で、CPU はメモリに比例して増えます。1 回の呼び出しは最大 30 分。プロビジョニングされた同時実行でコールドスタートを減らします。","ECS は AWS のコンテナオーケストレーター、EKS はマネージド Kubernetes です。Fargate はサーバーを管理せずにコンテナを実行します。","AWS Batch はジョブキューでバッチジョブを実行し、コンピューティングを自動でプロビジョニングします。EMR は Hadoop/Spark を実行し、タスクノードは HDFS を保存しないのでスポットに向いています。","エッジ: 軽量な処理には CloudFront Functions、複雑なロジックには Lambda@Edge。Local Zones、Wavelength、Outposts はコンピューティングをユーザーの近くに置きます。"],terms:[["compute optimized","CPU に最適化されたインスタンス"],["memory optimized","メモリに最適化されたインスタンス"],["burstable performance","CPU クレジットでバーストする性能（T ファミリー）"],["cluster placement group","1 つの AZ 内で近くに配置されたインスタンスのグループ"],["Elastic Fabric Adapter (EFA)","HPC/ML 向けのネットワークデバイス、OS バイパス"],["provisioned concurrency","事前に初期化された Lambda の実行環境、コールドスタートを削減"],["cold start","実行環境を初めて初期化するときの遅延"],["container orchestration","コンテナのオーケストレーション（ECS、EKS）"],["job queue","AWS Batch のジョブキュー"],["task node","計算のみを行い HDFS を保存しない EMR ノード"],["tightly coupled workload","ノード同士が常に通信し合うワークロード（HPC）"]]};
L.course["3-6"]={title:"スケーリングと疎結合: Auto Scaling、キュー、パブリッシュ/サブスクライブ",goals:["適切なスケーリングポリシーの種類を選べる: ターゲット追跡、ステップ、スケジュール、予測","キューの長さに基づくスケーリングも含め、スケーリングのメトリクスと条件を選べる","キュー（SQS）とパブリッシュ/サブスクライブ（SNS）を使い、コンポーネントを独立してスケールさせる","Amazon EC2 Auto Scaling、AWS Auto Scaling、Application Auto Scaling を区別できる","ウォームプール、事前に構築した AMI、スケジュールされたスケーリングでスケールアウトの時間を短縮する"],html:`
<h3>スケールアップか、スケールアウトか</h3>
<p><b>垂直スケーリング</b>（スケールアップ）はより大きなインスタンスに切り替えることです。シンプルですが上限があり、通常はダウンタイムが必要です。<b>水平スケーリング</b>（スケールアウト）はインスタンスを追加することです。上限はほぼなく耐障害性も高まりますが、アプリケーションは<b>ステートレス</b>（個々のマシンに状態を持たない）でなければなりません。セッションは ElastiCache または DynamoDB に、共有ファイルは S3/EFS に置きます。</p>
<p><b>伸縮性</b>（Elasticity）とは、負荷が増えたらスケールアウトし、<i>かつ</i>負荷が減ったらスケールインすることを自動で行うことです。試験で「elastic compute」と書かれているのはこのことです。</p>

<h3>Amazon EC2 Auto Scaling: ポリシーの種類</h3>
<table><tr><th>ポリシー</th><th>仕組み</th><th>使う場面</th></tr>
<tr><td><b>ターゲット追跡</b></td><td>メトリクスを目標値付近に保ち（例: CPU 平均 50%）、CloudWatch アラームを自動で作成します。サーモスタットのようなもの</td><td>デフォルトの選択肢。AWS が推奨</td></tr>
<tr><td><b>ステップスケーリング</b></td><td>お客様が作成したアラームのしきい値の超過度合いに応じて段階的に増減</td><td>超過の度合いによって対応を変えたい（少し超えたら 1 台、大きく超えたら 5 台追加）</td></tr>
<tr><td><b>シンプルスケーリング</b></td><td>1 回調整したらクールダウン（デフォルト 300 秒）を待つ</td><td>旧方式で、あまり使われない</td></tr>
<tr><td><b>スケジュールされたスケーリング</b></td><td>事前に決めた時刻（cron）に最小/最大/希望の容量を設定</td><td>ピークの時刻が事前に分かっている: 月曜朝 8 時、セール日</td></tr>
<tr><td><b>予測スケーリング</b></td><td>負荷の履歴を分析して日次/週次の周期を見つけ、予測して負荷が来る<i>前に</i>容量を増やす</td><td>周期的な負荷、起動に時間がかかるアプリケーション</td></tr></table>
<p>組み合わせることもできます。予測できる部分はスケジュールまたは予測スケーリングが担い、想定外の部分はターゲット追跡が担います。</p>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>ターゲット追跡は 25 度に設定したエアコンです。暑ければ強く、涼しければ弱く運転します。スケジュールは、お客さんが来る前にエアコンが入るようタイマーをかけることです。予測は、「毎日午後 2 時は混む」と学習して前もって運転を始めるエアコンです。</p>
</div>

<h3>スケーリングのメトリクスの選び方</h3>
<ul>
<li><b>CPU 平均</b>（ASGAverageCPUUtilization）: CPU 負荷の高いワークロードに向いています。</li>
<li><b>ALBRequestCountPerTarget</b>: ターゲットあたりのリクエスト数。CPU が負荷を正しく反映しない Web 層に向いています。</li>
<li><b>ネットワーク入出力</b>: データ転送のワークロード。</li>
<li><b>カスタムメトリクス</b>: 接続数、キューの長さ、メモリ（メモリは EC2 のデフォルトメトリクスではないため CloudWatch エージェントが必要）。</li>
</ul>
<p>原則: メトリクスは<b>インスタンス数に比例して変化する</b>ものでなければなりません。インスタンスを追加すると CPU 平均が下がる: 良い例です。一方、「ALB へのリクエスト総数」はインスタンスを追加しても変わらないため、そのままターゲット追跡には使えません。</p>

<h3>キューに基づくスケーリング: インスタンスあたりのバックログ</h3>
<p>SQS から読み取るワーカーでは、CPU は待機中の作業量を表しません。AWS は、<b>インスタンスあたりのバックログ</b>（backlog per instance）= キュー内のメッセージ数（ApproximateNumberOfMessages）÷ 実行中のインスタンス数 というメトリクスでターゲット追跡を使うよう推奨しています。メッセージの総数だけを見るのは不十分です。処理しているインスタンスの数を考慮していないからです。目標値 = 許容できるレイテンシー ÷ 1 メッセージあたりの平均処理時間 です。</p>
<div class="flow"><span>プロデューサー</span><span>SQS キュー</span><span>CloudWatch: インスタンスあたりのバックログ</span><span>ワーカーの Auto Scaling グループ</span></div>

<h3>疎結合: 各層を独立してスケールさせる</h3>
<p>Web 層が処理層を直接（同期的に）呼び出すと、処理層が遅ければシステム全体が遅くなり、2 つの層を一緒にスケールさせなければなりません。間に<b>キュー</b>を置きます。</p>
<ul>
<li>Web 層はメッセージを書き込み、すぐにユーザーに応答します。</li>
<li>キューは急増したトラフィックを<b>バッファリング</b>し、リクエストを失いません。</li>
<li>ワーカーは Web 層とは独立してキューの長さに応じてスケールし、スポットも使えます。</li>
</ul>
<table><tr><th>パターン</th><th>サービス</th><th>特徴</th></tr>
<tr><td><b>キュー</b>（1 つのメッセージを 1 つのコンシューマーが処理）</td><td>Amazon SQS</td><td>コンシューマーがプル。標準: ほぼ無制限のスループット、少なくとも 1 回の配信。FIFO: 厳密な順序、1 回限りの処理</td></tr>
<tr><td><b>パブリッシュ/サブスクライブ</b>（1 つのメッセージを複数のサブスクライバーへ）</td><td>Amazon SNS</td><td>SQS、Lambda、HTTP、E メールなどへプッシュ</td></tr>
<tr><td><b>ファンアウト</b></td><td>SNS トピック → 複数の SQS キュー</td><td>各サブシステムが専用のキューを持ち、並列かつ独立して処理</td></tr>
<tr><td><b>イベントバス</b></td><td>Amazon EventBridge</td><td>ルールによるイベントのルーティング、SaaS との統合</td></tr>
<tr><td><b>ストリーム</b></td><td>Amazon Kinesis Data Streams</td><td>複数のコンシューマーが再読み取りでき、シャード単位で順序を保持（レッスン 3-11）</td></tr></table>
<p>SQS FIFO はバッチ処理なしで API ごとに毎秒最大 300 回の API 呼び出しをサポートします（バッチ処理と高スループットモードを使えばはるかに多くなります）。SQS のメッセージの最大サイズは現在 1 MiB です。SQS/SNS の詳細はドメイン 2 で扱います。ここでは<b>パフォーマンスとスケーリング</b>の観点に注目します。</p>

<h3>より速くスケールする</h3>
<ul>
<li>ユーザーデータで時間のかかるインストールを行う代わりに、<b>事前に構築した AMI</b>（ゴールデン AMI）を使う。</li>
<li><b>ウォームプール</b>: Auto Scaling グループの横に置かれた、事前に初期化済みのインスタンス（停止中、実行中、または休止状態）のプールです。スケールアウトが必要になると、グループはゼロから起動する代わりにウォームプールからインスタンスを取り出します。</li>
<li><b>スケジュールされたスケーリング/予測スケーリング</b>でピーク時間の前に容量を用意する。</li>
<li><b>インスタンスのウォームアップ</b>とヘルスチェックの猶予期間を正しく設定し、新しいインスタンスが準備できる前にメトリクスに含まれたり「unhealthy」と判定されたりしないようにする。</li>
</ul>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「アプリケーションの起動に 10 分かかり、毎朝 9 時に負荷が急増する」: ターゲット追跡だけでは常に後手に回ります。正解はスケジュールされたスケーリング（時刻が分かっている）、予測スケーリング（周期的に繰り返す）、またはウォームプールで、「CPU のしきい値を 20% に下げる」ではありません。</p>
</div>

<h3>AWS Auto Scaling と Application Auto Scaling</h3>
<p><b>Amazon EC2 Auto Scaling</b> は EC2 の Auto Scaling グループだけを担当します。ほかのサービスは <b>Application Auto Scaling</b> でスケールします。ECS サービスのタスク数、DynamoDB の容量、Aurora レプリカの数、Lambda のプロビジョニングされた同時実行などです。</p>
<p><b>AWS Auto Scaling</b>（スケーリングプラン）は、1 つのアプリケーションの複数のリソースのスケーリングを一元的に設定する場所です。EC2 Auto Scaling グループ、ECS サービス、スポットフリート、DynamoDB のテーブルとインデックス、Aurora レプリカが対象です。「複数の種類のリソースのスケーリングを 1 か所で管理する」と問われたら → AWS Auto Scaling です。</p>

<h3>サーバーレス層とコンテナ層のスケーリング</h3>
<p>Lambda は同時実行の制限内でリクエスト数に応じて自動でスケールします。SQS → Lambda（イベントソースマッピング）は、スケーリングを管理する必要のないサーバーレスのワーカーパターンです。ECS サービスはターゲット追跡（CPU、メモリ、ALBRequestCountPerTarget）でタスク数をスケールします。Fargate なら基盤となるマシンのクラスターをスケールする必要はありません。</p>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>10 月 20 日、ケーキの注文が 15 倍に増えます。以前は Web 層が請求書印刷サービスを直接呼び出していたため、サイト全体が止まってしまいました。Minh は構成を変えました。注文を SNS トピックに発行し、3 つの SQS キュー（請求書、キッチン、配送）にファンアウトします。各ワーカーグループは自分のキューのインスタンスあたりのバックログに応じてスケールします。Web 層は ALBRequestCountPerTarget によるターゲット追跡に加え、祝日は朝 6 時から容量を増やしておくスケジュールされたスケーリングを使います。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「keep average CPU at 50%」→ <b>ターゲット追跡</b>。</li>
<li>「known traffic spike every Monday 8 AM」→ <b>スケジュールされたスケーリング</b>。「recurring daily pattern, long boot time」→ <b>予測スケーリング</b>。</li>
<li>「workers process messages from SQS; scale based on demand」→ <b>キューの長さ / インスタンスあたりのバックログ</b>でスケール。</li>
<li>「components scale independently」「absorb spikes」「loosely coupled」→ 間に <b>SQS</b>。</li>
<li>「one event, multiple independent consumers」→ <b>SNS から SQS へのファンアウト</b>。</li>
<li>「reduce scale-out latency for slow-booting instances」→ <b>ウォームプール</b>。</li>
</ul></div>
`,summary:["スケールアウトにはステートレスなアプリケーションが必要です。セッションは ElastiCache/DynamoDB に置きます。","ターゲット追跡がデフォルトの選択肢です。段階的に対応したいならステップ、時刻が分かっているならスケジュール、負荷が周期的に繰り返すなら予測を使います。","スケーリングのメトリクスはインスタンス数に比例して変化するものにします: CPU 平均、ALBRequestCountPerTarget、SQS ワーカーならインスタンスあたりのバックログ。","層の間に SQS を置いて負荷をバッファリングし、各層を独立してスケールさせます。複数のシステムが同じイベントを受け取るなら SNS で複数の SQS キューにファンアウトします。","ウォームプール、ゴールデン AMI、スケジュールされたスケーリングでスケールアウトの時間を短縮します。シンプルスケーリングのデフォルトのクールダウンは 300 秒です。","AWS Auto Scaling（スケーリングプラン）は EC2 Auto Scaling グループ、ECS、スポットフリート、DynamoDB、Aurora レプリカのスケーリングを 1 か所で管理します。"],terms:[["horizontal scaling","スケールアウト: インスタンスを追加する"],["vertical scaling","スケールアップ: より大きなインスタンスに切り替える"],["target tracking scaling","メトリクスを目標値付近に保つ"],["step scaling","しきい値の超過度合いに応じて段階的にスケール"],["scheduled scaling","事前に決めたスケジュールでスケール"],["predictive scaling","履歴から負荷を予測して事前にスケール"],["backlog per instance","待機中のメッセージ数 ÷ インスタンス数"],["warm pool","スケールアウトに備えて事前に初期化されたインスタンスのプール"],["decoupling","キュー/イベントでコンポーネントを切り離すこと（疎結合）"],["publish/subscribe","パブリッシュ/サブスクライブモデル（SNS）"],["fan-out","1 つのメッセージを複数の宛先に配信する"]]};
L.course["3-7"]={title:"高性能なリレーショナルデータベース: Amazon RDS、Amazon Aurora、リードレプリカ、RDS Proxy",goals:["マルチ AZ（可用性）とリードレプリカ（読み取りのスケーリング）を区別し、要件に応じてレプリカを構成できる","RDS の容量を計画できる: インスタンスクラス、ストレージタイプ、プロビジョンド IOPS","RDS、Aurora、Aurora Serverless、Aurora Global Database から選べる","接続数が多すぎる問題を RDS Proxy で解決できる","同種（homogeneous）と異種（heterogeneous）の移行に適したエンジンとツールを選べる"],html:`
<h3>アクセスパターンから始める</h3>
<p>データベースを設計するときの最初の問い: ワークロードは<b>読み取り負荷が高い</b>（read-intensive）のか、<b>書き込み負荷が高い</b>（write-intensive）のか。</p>
<table><tr><th>症状</th><th>対処の方向性</th></tr>
<tr><td>読み取りが多く、レポートのクエリがトランザクションを遅くする</td><td>リードレプリカ、キャッシュ（レッスン 3-8）</td></tr>
<tr><td>同じクエリが何度も繰り返される</td><td>ElastiCache でキャッシュ</td></tr>
<tr><td>書き込みが多く、I/O がボトルネック</td><td>より大きなインスタンスクラス、IOPS の多い io2 Block Express/gp3 ストレージ。または Aurora。データモデルが許せば DynamoDB への移行</td></tr>
<tr><td>短時間の接続が多すぎる（Lambda）</td><td>RDS Proxy</td></tr>
<tr><td>負荷が不規則で、ほとんど使われない時間がある</td><td>Aurora Serverless v2</td></tr></table>
<p>注意: リードレプリカは<b>書き込みには役立ちません</b>。リレーショナルデータベースの書き込みは主にスケールアップで拡張します。</p>

<h3>Amazon RDS: エンジンと容量計画</h3>
<p>Amazon RDS は 6 つのエンジンをサポートしています: <b>IBM Db2、MariaDB、Microsoft SQL Server、MySQL、Oracle Database、PostgreSQL</b>。パッチ適用、バックアップ、フェイルオーバーは AWS が担い、お客様は次を選びます。</p>
<ul>
<li><b>DB インスタンスクラス</b>: 汎用（M）、多くのメモリを必要とするデータベース向けのメモリ最適化（R、X）、開発/テスト向けのバースト可能（T）。</li>
<li><b>ストレージ</b>: 汎用 SSD（<b>gp3</b>、ベースライン 3,000 IOPS と 125 MiB/s。gp2 は前世代）またはプロビジョンド IOPS SSD（<b>io2 Block Express</b>、最大 256,000 IOPS。io1 は前世代）。マグネティックは廃止され、新しいインスタンスでは使えません。</li>
<li><b>ストレージの自動スケーリング</b>: 空き容量が 10% 以下になると、RDS がダウンタイムなしで自動的に容量を増やします。データの増加量を予測できないときに使います。</li>
</ul>
<p>問題文に「I/O-intensive OLTP, consistent low latency」とあれば → プロビジョンド IOPS。「cost-effective, moderate」とあれば → gp3 です。</p>

<h3>マルチ AZ とリードレプリカの違い</h3>
<table><tr><th></th><th>マルチ AZ DB インスタンス</th><th>リードレプリカ</th><th>マルチ AZ DB クラスター</th></tr>
<tr><td>目的</td><td>高可用性</td><td>読み取りのスケーリング、リージョン間の DR</td><td>両方</td></tr>
<tr><td>レプリケーション</td><td>1 つのスタンバイへ同期</td><td><b>非同期</b></td><td>2 つのリーダーへ半同期</td></tr>
<tr><td>コピーから読み取れるか</td><td><b>いいえ</b>: スタンバイは読み取りを処理しない</td><td>はい</td><td>はい（別の 2 つの AZ にある 2 つのリーダー）</td></tr>
<tr><td>自動フェイルオーバー</td><td>あり</td><td>なし（手動で昇格）</td><td>あり</td></tr></table>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「読み取り負荷を減らすためにマルチ AZ を有効にする」は、マルチ AZ DB インスタンスでは誤りです。スタンバイからは読み取れないからです。読み取り負荷を減らすには、リードレプリカ（またはマルチ AZ DB クラスター、または Aurora）を使います。逆に、リードレプリカは自動的な高可用性のソリューションではありません。</p>
</div>

<h3>リードレプリカの構成</h3>
<ul>
<li>レプリケーションは<b>非同期</b>なので<b>レプリカラグ</b>があります。レプリカから読み取るアプリケーションは、数秒遅れのデータを許容する必要があります（結果整合性）。書き込み直後に読み取る必要があるトランザクションはプライマリから読み取ります。</li>
<li>現在のクォータ: <b>プライマリあたり 15 個のリードレプリカ</b>。</li>
<li>各レプリカには専用のエンドポイントがあり、読み取りの分散はアプリケーション側で行う必要があります（または Route 53 の加重レコード、RDS Proxy のリーダーエンドポイントを使います）。RDS はレプリカを自動で追加・削除しません。</li>
<li><b>クロスリージョンリードレプリカ</b>: 別のリージョンのユーザーの近くに読み取り用データを置き、DR の手段にもなります。</li>
<li>レプリカは独立したデータベースに<b>昇格</b>できます。</li>
<li>レポート/BI ツールをレプリカに向け、プライマリのトランザクションに影響させないようにします。</li>
</ul>

<h3>Amazon Aurora: ストレージ層が RDS と異なる</h3>
<p><b>Amazon Aurora</b> は <b>MySQL と PostgreSQL に互換</b>ですが、独自の分散ストレージ層を使います。<b>3 つの AZ にまたがってデータのコピーを 6 つ</b>保持し、ボリュームは自動で拡張します（最近のエンジンバージョンでは最大 256 TiB）。AWS は、同等のハードウェア上で標準の MySQL や PostgreSQL の最大 6 倍のスループットを公表しています。</p>
<ul>
<li>最大 <b>15 個の Aurora レプリカ</b>がプライマリとボリュームを<b>共有</b>するため、ラグは通常 100 ミリ秒未満で、レプリカはフェイルオーバー先にもなります。</li>
<li>書き込みには<b>クラスターエンドポイント</b>（ライター）、<b>リーダーエンドポイント</b>はレプリカ間で接続を自動的に分散し、<b>カスタムエンドポイント</b>はインスタンスのグループをまとめます（例: レポート専用の大きなレプリカ）。</li>
<li><b>Aurora Auto Scaling</b> は負荷に応じて Aurora レプリカを自動で追加・削除します。</li>
<li><b>パラレルクエリ</b>（Aurora MySQL）は、トランザクションデータに対する分析クエリを高速化します。</li>
</ul>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>RDS のリードレプリカは、帳簿をコピーして支店に送るようなものです。遅れがあり、各支店はそれぞれ自分のコピーを持ちます。Aurora レプリカは、部屋の真ん中に置いた<i>1 冊</i>の帳簿を複数の社員が一緒に読むようなものです。遅れはほとんどなく、誰でも記帳係を代わることができます。</p>
</div>

<h3>Aurora Serverless v2 と Aurora Global Database</h3>
<p><b>Amazon Aurora Serverless（v2）</b>は負荷に応じて容量を自動で増減し、<b>ACU</b>（Aurora キャパシティーユニット。1 ACU は約 2 GiB のメモリと、それに見合う CPU とネットワーク）で測定します。現在のドキュメントでは、バージョンに応じて容量の範囲は <b>0～384 ACU</b> とされています。新しいバージョンでは、接続がないときに 0 ACU まで自動で一時停止できます。<b>不規則で予測しにくい負荷、開発/テスト、新しいアプリケーション</b>、またはマルチテナントに使います。</p>
<p><b>Aurora Global Database</b>: 1 つのリージョンに 1 つのプライマリクラスターを置き、ほかのリージョンに最大 <b>10 個のセカンダリクラスター</b>を置きます。ストレージ層でレプリケーションされ、ラグは通常 1 秒未満です。世界中のユーザーは最寄りのリージョンで読み取り、プライマリリージョンで障害が起きたらセカンダリをプライマリに昇格できます。リレーショナルデータベースで「low-latency global reads」や「RPO/RTO の低いリージョン間 DR」が求められたときの答えです。</p>

<h3>RDS Proxy: 接続プーリング</h3>
<p>データベースへの接続はそれぞれメモリと CPU を消費します。サーバーレスアプリケーション（何千もの Lambda が同時に実行される）や、接続を頻繁に開閉するアプリケーションは、データベースの接続を使い果たしやすくなります（「too many connections」）。<b>Amazon RDS Proxy</b> は間に入って<b>接続をプールして共有する</b>ため、データベースに過負荷をかけずにアプリケーションをスケールできます。プロキシはフェイルオーバー中もアプリケーションの接続を維持し、マルチ AZ ではフェイルオーバー時間を最大 66% 短縮します。また、IAM 認証と Secrets Manager からのパスワード取得をサポートします。Aurora、RDS for MySQL、MariaDB、PostgreSQL、SQL Server をサポートしています。</p>

<h3>エンジンの選択とデータベースの移行</h3>
<table><tr><th>状況</th><th>選択</th></tr>
<tr><td>MySQL/PostgreSQL を使っているアプリケーションで、コードの変更を少なくしつつ性能と高可用性を高めたい</td><td>Aurora（互換）</td></tr>
<tr><td>商用アプリケーションが Oracle または SQL Server を必要とする</td><td>RDS for Oracle / SQL Server（エンジンを維持）</td></tr>
<tr><td>商用ライセンスのコストをなくしたい</td><td>Aurora PostgreSQL/MySQL へ移行（異種）</td></tr>
<tr><td>OS へのアクセスや RDS がサポートしない機能が必要</td><td>EC2 上の自己管理データベース（または RDS Custom）</td></tr></table>
<p><b>同種移行</b>（同じエンジン、例: MySQL → RDS for MySQL）: エンジンのネイティブツールまたは <b>AWS DMS</b> を使います。<b>異種移行</b>（異なるエンジン、例: Oracle → Aurora PostgreSQL）: まず <b>AWS Schema Conversion Tool（AWS SCT）</b>または DMS Schema Conversion で<b>スキーマを変換</b>し、次に <b>AWS DMS</b> でデータを移します。DMS は変更を継続的にレプリケーション（継続的なレプリケーション）するため、ごく短いダウンタイムで移行できます。</p>
<div class="flow"><span>オンプレミスの Oracle</span><span>AWS SCT: スキーマを変換</span><span>AWS DMS: 全ロード + 変更のレプリケーション</span><span>Aurora PostgreSQL</span></div>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon の注文データベースは RDS for MySQL で動いています。日次の売上レポートのせいで注文ページが遅くなります。最初の一手として、Minh はリードレプリカを作成し、BI ツールをそちらに向けます。規模が大きくなると Aurora MySQL に移行します。アプリケーションはクラスターエンドポイント経由で書き込み、リーダーエンドポイント経由で読み取り、祝日には Aurora Auto Scaling がレプリカを追加します。決済処理の Lambda は RDS Proxy 経由で接続します。日本市場に進出すると、Aurora Global Database によって東京のお客様はローカルで読み取れるようになります。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「offload read traffic / reporting queries」→ <b>リードレプリカ</b>（Aurora ならリーダーエンドポイント）。</li>
<li>「standby」「automatic failover」「high availability」→ <b>マルチ AZ</b>。</li>
<li>「too many connections」「Lambda functions connect to RDS」→ <b>RDS Proxy</b>。</li>
<li>「unpredictable / intermittent workload」「scale capacity automatically」→ <b>Aurora Serverless v2</b>。</li>
<li>「global users, low-latency reads, relational, cross-Region DR」→ <b>Aurora Global Database</b>。</li>
<li>「Oracle to PostgreSQL」→ <b>AWS SCT + AWS DMS</b>。同じエンジンなら <b>DMS</b> だけで十分。</li>
</ul></div>
`,summary:["マルチ AZ DB インスタンスは高可用性のためのもので、スタンバイは読み取れません。リードレプリカは読み取りのスケーリングのためのもので、非同期レプリケーションなのでラグがあります。","RDS: プライマリあたり最大 15 個のリードレプリカ、クロスリージョン対応、昇格可能。読み取りの分散はアプリケーション側で行います。","Aurora: 3 つの AZ に 6 つのコピー、ストレージを共有する最大 15 個のレプリカでラグは通常 100 ミリ秒未満、リーダーエンドポイントが接続を自動で分散します。","Aurora Serverless v2 は不規則な負荷に対して ACU 単位で自動スケールします。Aurora Global Database は最大 10 個のセカンダリクラスターを持ち、ラグは通常 1 秒未満です。","RDS Proxy は Lambda や短時間の接続が多いアプリケーションのために接続をプールし、フェイルオーバー時間も短縮します。","RDS のストレージ: 汎用には gp3、安定して高い IOPS が必要なら io2 Block Express。容量を予測しにくいならストレージの自動スケーリングを有効にします。","異なるエンジンへの移行には AWS SCT（スキーマ変換）+ AWS DMS（データ移行、変更のレプリケーション）が必要です。"],terms:[["read replica","非同期でレプリケーションされる読み取り専用のコピー"],["replica lag","レプリカのデータの遅れ"],["read-intensive","読み取りの多いワークロード"],["write-intensive","書き込みの多いワークロード"],["reader endpoint","読み取り接続を分散する Aurora のエンドポイント"],["connection pooling","データベース接続をまとめて共有すること"],["Aurora capacity unit (ACU)","Aurora Serverless の容量の単位"],["Provisioned IOPS","ストレージに固定でプロビジョニングされる IOPS"],["homogeneous migration","同じエンジンへの移行"],["heterogeneous migration","異なるエンジンへの移行、スキーマ変換が必要"],["storage autoscaling","RDS がストレージ容量を自動で増やす機能"]]};
L.course["3-8"]={title:"NoSQL、キャッシュ、専用データベース: DynamoDB、ElastiCache とそのほかの選択肢",goals:["データモデルとアクセスパターンに応じてリレーショナルと非リレーショナルのデータベースを選べる","DynamoDB の容量を計画できる: RCU/WCU、オンデマンド、パーティションキー、インデックス","適切な戦略でキャッシュを組み込める: 遅延読み込み、書き込みスルー、TTL。DAX と ElastiCache","専用データベースを見分けられる: DocumentDB、Keyspaces、Neptune、Redshift、OpenSearch"],html:`
<h3>リレーショナルか、非リレーショナルか</h3>
<table><tr><th></th><th>リレーショナル（RDS、Aurora）</th><th>非リレーショナル（DynamoDB…）</th></tr>
<tr><td>モデル</td><td>固定スキーマのテーブル、JOIN、複雑なトランザクション</td><td>キーバリュー、ドキュメント、グラフ、ワイドカラム。柔軟なスキーマ</td></tr>
<tr><td>拡張</td><td>主にスケールアップ。読み取りはレプリカでスケールアウト</td><td>ほぼ無制限の水平スケールアウト</td></tr>
<tr><td>適した用途</td><td>アドホッククエリ、複雑なリレーション、ERP、金融</td><td>事前に分かっているアクセスパターン、非常に多いトラフィック、安定した低レイテンシー</td></tr></table>
<p>試験のシグナル: 「complex joins」「existing SQL application」→ リレーショナル。「key-value」「millions of requests per second」「single-digit millisecond」「serverless」「schema changes frequently」→ DynamoDB。</p>

<h3>Amazon DynamoDB: 容量</h3>
<p>DynamoDB はサーバーレスの NoSQL で、どの規模でも<b>1 桁ミリ秒</b>のレイテンシーです。項目の最大サイズは <b>400 KB</b> です（それより大きいデータは S3 に保存し、DynamoDB にはポインターを保存します）。</p>
<table><tr><th>キャパシティーモード</th><th>課金方法</th><th>使う場面</th></tr>
<tr><td><b>オンデマンド</b></td><td>リクエストごとに支払い、容量計画は不要</td><td>新しい、不規則、予測しにくい負荷。容量を管理したくない</td></tr>
<tr><td><b>プロビジョンド</b>（+ Auto Scaling）</td><td>RCU/WCU を設定。負荷が安定して予測できるなら安い</td><td>安定した負荷、または緩やかに増減する負荷</td></tr></table>
<ul>
<li><b>1 RCU</b> = 最大 <b>4 KB</b> の項目に対して、毎秒 1 回の強力な整合性のある読み込み（または 2 回の結果整合性のある読み込み）。</li>
<li><b>1 WCU</b> = 最大 <b>1 KB</b> の項目に対して、毎秒 1 回の書き込み。</li>
</ul>
<p>例: 8 KB の項目を毎秒 100 件、強力な整合性で読み込む → 100 × (8 ÷ 4) = 200 RCU。結果整合性を許容できるなら 100 RCU で済みます。</p>

<h3>DynamoDB: パーティションキーとインデックス</h3>
<p>DynamoDB は<b>パーティションキー</b>でデータを分散します。<b>値の種類が多く、均等にアクセスされる</b>キー（ユーザー ID、注文 ID）なら負荷が均等に分散されます。値の種類が少ないキー（ステータス、日付）は<b>ホットパーティション</b>を生み、全体の容量に余裕があってもスロットリングされます。</p>
<ul>
<li><b>グローバルセカンダリインデックス（GSI）</b>: ベーステーブルとは異なるパーティションキーとソートキーを持ちます。いつでも作成でき、デフォルトでテーブルあたり最大 20 個です。Scan の代わりに別の属性でクエリするために使います。</li>
<li><b>ローカルセカンダリインデックス（LSI）</b>: パーティションキーは同じで、ソートキーが異なります。<b>テーブル作成時にしか作成できず</b>、最大 5 個です。</li>
<li><b>Query</b>（キーによる検索）は速くて安く、<b>Scan</b> はテーブル全体を読むため遅く、容量を多く消費します。パフォーマンスの問題で「Scan」が出てきたら、答えはたいてい GSI の追加です。</li>
</ul>
<p>関連機能: <b>TTL</b> は期限切れの項目を自動で削除します（セッション、ログ）。<b>DynamoDB Streams</b> は変更を 24 時間記録し、Lambda をトリガーできます。<b>グローバルテーブル</b>は世界中のユーザーのために<b>マルチリージョン、マルチアクティブ</b>（すべてのリージョンで書き込み可能）でレプリケーションします。</p>

<h3>なぜキャッシュが必要か</h3>
<p>キャッシュはよく使う結果をメモリに保持し、数ミリ秒または数マイクロ秒で応答すると同時に、データベースの<b>読み取り負荷を減らします</b>。読み取りが多く、変更が少なく、計算コストの高いデータ（集計クエリ、ランキング、商品ページ）に最も適しています。</p>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>キャッシュはカウンターに貼った付せんのようなものです。お客さんが何度も聞くこと（「今日はどんなケーキがありますか？」）を書いておけば、毎回キッチンまで聞きに行かずに済みます。唯一の問題は、メニューが変わったら付せんを直すのを忘れないようにすることです。</p>
</div>

<h3>キャッシュ戦略</h3>
<table><tr><th>戦略</th><th>やり方</th><th>長所</th><th>短所</th></tr>
<tr><td><b>遅延読み込み</b>（キャッシュアサイド）</td><td>まずキャッシュを読み、ミスしたらデータベースを読んでキャッシュに書き込む</td><td>実際に要求されたデータだけをキャッシュする。キャッシュが故障しても動作する</td><td>ミス時は遅い。データが古くなる（stale）可能性がある</td></tr>
<tr><td><b>書き込みスルー</b></td><td>データベースに書き込むたびにキャッシュにも書き込む</td><td>キャッシュが常に最新</td><td>書き込みが遅くなる。誰も読まないデータまでキャッシュする。新しいノードにはデータがない</td></tr>
<tr><td><b>TTL</b></td><td>キーに有効期限を設定する</td><td>古さを制限し、不要なデータを片付ける</td><td>適切な TTL を選ぶ必要がある</td></tr></table>
<p>実際には 3 つを組み合わせることがよくあります。遅延読み込み + 重要なデータには書き込みスルー + 安全網として TTL です。</p>

<h3>Amazon ElastiCache と DAX</h3>
<p><b>Amazon ElastiCache</b> は <b>Valkey、Memcached、Redis OSS</b> のエンジンをサポートし、サーバーレスと、自分で設計するノードのクラスターの両方を選べます。</p>
<table><tr><th></th><th>Valkey / Redis OSS</th><th>Memcached</th></tr>
<tr><td>データ型</td><td>豊富: リスト、セット、ソート済みセット、ハッシュ…</td><td>シンプルなキーバリュー</td></tr>
<tr><td>レプリケーション、フェイルオーバー（マルチ AZ）</td><td>あり</td><td>なし</td></tr>
<tr><td>バックアップ/復元、pub/sub</td><td>あり</td><td>pub/sub なし、レプリケーションなし</td></tr>
<tr><td>マルチスレッド</td><td>—</td><td>あり: マルチコアのノードを活用できる</td></tr>
<tr><td>使う場面</td><td>永続的なセッションストア、ランキング（ソート済みセット）、キュー、高可用性が必要</td><td>最もシンプルなキャッシュ、ノードの追加で水平にスケール</td></tr></table>
<p><b>グローバルデータストア</b>（Valkey/Redis OSS）は、キャッシュを別のリージョンの読み取り専用クラスターにレプリケーションします。</p>
<p><b>DynamoDB Accelerator（DAX）</b>は <b>DynamoDB API と互換性のある</b>インメモリキャッシュです。コードをほとんど変更せずに、読み取りレイテンシーをミリ秒から<b>マイクロ秒</b>に短縮します。DAX は結果整合性のある読み込みを処理します。強力な整合性のある読み込みが必要なアプリケーションには向きません。</p>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>DAX は DynamoDB 専用です。RDS/Aurora のキャッシュは ElastiCache です（アプリケーションのコード変更が必要）。また、問題が「microsecond latency for DynamoDB reads with minimal code changes」を求めていれば、ElastiCache ではなく DAX です。</p>
</div>

<h3>専用データベース（purpose-built）</h3>
<table><tr><th>ニーズ</th><th>サービス</th><th>キーワード</th></tr>
<tr><td>JSON ドキュメント、MongoDB 互換</td><td><b>Amazon DocumentDB</b></td><td>「MongoDB workloads」、既存のドライバーとコードをそのまま使う</td></tr>
<tr><td>ワイドカラム、Apache Cassandra 互換</td><td><b>Amazon Keyspaces</b></td><td>「Cassandra」「CQL」、サーバーレス</td></tr>
<tr><td>グラフ: 多段階のリレーション</td><td><b>Amazon Neptune</b></td><td>ソーシャルネットワーク、レコメンデーション、不正検出。Gremlin、openCypher、SPARQL</td></tr>
<tr><td>データウェアハウス、OLAP 分析</td><td><b>Amazon Redshift</b></td><td>ペタバイト、複雑な集計クエリ、BI</td></tr>
<tr><td>全文検索、ログ分析</td><td><b>Amazon OpenSearch Service</b></td><td>全文検索、ログ分析、ダッシュボード</td></tr>
<tr><td>メモリ内のキーバリュー/セッション</td><td><b>ElastiCache</b></td><td>1 ミリ秒未満、セッションストア</td></tr></table>
<p><b>Amazon Redshift</b> はペタバイト規模のマネージドデータウェアハウスです。パフォーマンスで覚えておくべき点: <b>Redshift Spectrum</b> は S3 内のファイルをテーブルに読み込まずにクエリします。<b>同時実行スケーリング</b>（Concurrency Scaling）は多数のクエリが同時に実行されると容量を自動で追加します。<b>Redshift Serverless</b> はクラスターの設定が不要です。Redshift をトランザクション（OLTP）データベースとして使わないこと、また OLTP データベースで重い分析レポートを実行しないことが大切です。</p>

<h3>データベースをどこに置くか: リージョンと AZ</h3>
<ul>
<li>データベースは<b>同じリージョンで、アプリケーション層の近く</b>に置き、データ層専用のプライベートサブネットに配置します。</li>
<li>複数の大陸のユーザーが高速に読み取る必要がある: <b>Aurora Global Database</b>、<b>DynamoDB グローバルテーブル</b>、クロスリージョンリードレプリカ、ElastiCache グローバルデータストア。</li>
<li>複数のリージョンで書き込む必要がある: <b>DynamoDB グローバルテーブル</b>（マルチアクティブ）。</li>
</ul>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>お客様のショッピングカートとログインセッションは DynamoDB のオンデマンドに保存しています（キーは顧客 ID、TTL は 7 日）。「今日の売れ筋ケーキ トップ 10」ページは、以前は表示のたびに Aurora で重い集計クエリを実行していましたが、Minh は結果をソート済みセットで ElastiCache に入れ、TTL を 60 秒にしました。「このケーキを買ったお客様はこちらも購入…」機能には Neptune を使います。複数年の売上レポートは Redshift で実行し、古いデータは Redshift Spectrum で S3 から読み取ります。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「key-value」「serverless」「single-digit millisecond at any scale」→ <b>DynamoDB</b>。「unpredictable traffic」→ <b>オンデマンド</b>。</li>
<li>「microsecond read latency for DynamoDB」→ <b>DAX</b>。</li>
<li>「reduce database load for repeated read queries」→ <b>ElastiCache</b>。「leaderboard」「session store with failover」→ <b>Valkey/Redis OSS</b>。</li>
<li>「throttling on one partition」「hot key」→ 値の種類が多い<b>パーティションキー</b>に設計し直す。</li>
<li>「query by a non-key attribute without Scan」→ <b>GSI</b>。</li>
<li>「MongoDB」→ <b>DocumentDB</b>。「Cassandra」→ <b>Keyspaces</b>。「graph/relationships」→ <b>Neptune</b>。「data warehouse/OLAP」→ <b>Redshift</b>。</li>
</ul></div>
`,summary:["JOIN や複雑なトランザクションにはリレーショナル。大規模なキーバリュー、1 桁ミリ秒のレイテンシーには DynamoDB（項目は最大 400 KB）。","1 RCU = 最大 4 KB の項目に対し毎秒 1 回の強力な整合性のある読み込み（または結果整合性で 2 回）。1 WCU = 最大 1 KB の項目に対し毎秒 1 回の書き込み。予測しにくい負荷にはオンデマンド。","値の種類が多く均等にアクセスされるパーティションキーでホットパーティションを避けます。別の属性でクエリするには GSI。LSI はテーブル作成時にしか作れません。","遅延読み込みはミス時にだけキャッシュします（古くなる可能性あり）。書き込みスルーはキャッシュを常に最新に保ちます。TTL は古さを制限します。","ElastiCache: 豊富なデータ構造、レプリケーション、フェイルオーバーが必要なら Valkey/Redis OSS、シンプルなマルチスレッドのキャッシュなら Memcached。DAX は DynamoDB 専用のマイクロ秒のキャッシュです。","専用: DocumentDB（MongoDB）、Keyspaces（Cassandra）、Neptune（グラフ）、Redshift（データウェアハウス）、OpenSearch（検索、ログ）。","グローバル: DynamoDB グローバルテーブル（マルチアクティブ）、Aurora Global Database、グローバルデータストア。"],terms:[["non-relational (NoSQL)","非リレーショナル"],["read capacity unit (RCU)","DynamoDB の読み込みキャパシティーユニット"],["write capacity unit (WCU)","DynamoDB の書き込みキャパシティーユニット"],["on-demand capacity mode","リクエストごとに支払い、プロビジョニング不要"],["partition key","DynamoDB のパーティションキー"],["hot partition","負荷が集中したパーティション"],["global secondary index (GSI)","ベーステーブルと異なるキーを持つインデックス"],["lazy loading","ミス時にキャッシュに読み込むこと"],["write-through","データベースへの書き込みと同時にキャッシュにも書き込むこと"],["time to live (TTL)","データの有効期間"],["in-memory","メモリ（RAM）内に保存"],["data warehouse","分析用のデータストア（OLAP）"]]};

L.course["3-9"]={title:"高性能なネットワークアーキテクチャ: VPC 設計、負荷分散、CloudFront と Global Accelerator",goals:["多層 VPC を設計する: サブネット、ルーティング、将来の拡張に十分な IP アドレス空間","適切なロードバランサー（ALB、NLB、GWLB）と負荷分散戦略を選ぶ","Amazon CloudFront と AWS Global Accelerator、Route 53 のルーティングポリシーを区別する","パフォーマンス要件を満たすようにリソースを適切な場所（サブネット、AZ、リージョン、エッジ）に配置する"],html:`
<h3>VPC の IP アドレス設計</h3>
<ul>
<li>VPC の IPv4 CIDR は <b>/16</b>（65,536 アドレス）から <b>/28</b>（16 アドレス）までです。足りなくなったら<b>セカンダリ CIDR</b> を追加します。</li>
<li>各サブネットは<b>1 つの AZ</b> に完全に収まります。AWS は各サブネットで <b>5 つのアドレス</b>（先頭の 4 つと末尾の 1 つ）を予約するため、/28 サブネットで使えるのは 11 アドレスだけです。</li>
<li>オンプレミスのネットワークや他の VPC と<b>重複しない</b> CIDR を選びます。CIDR が一致または重複する VPC 間では VPC ピアリングを作成できず、Transit Gateway や VPN でもルーティングできません。</li>
<li>将来のために余裕を残します。Lambda の ENI、EKS の Pod、インターフェイスエンドポイント、ロードバランサーはすべてサブネットの IP アドレスを消費します。</li>
</ul>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>クォータに余裕があるのに Auto Scaling が「インスタンスを起動できない」場合、サブネットの <b>IP アドレスが枯渇</b>している可能性があります。サブネットはサイズを変更できないため、新しいサブネット（またはセカンダリ CIDR）を追加し、Auto Scaling グループに加えるのが解決策です。</p>
</div>

<h3>多層（マルチティア）アーキテクチャ</h3>
<table><tr><th>層</th><th>サブネット</th><th>外向きのルート</th><th>配置するもの</th></tr>
<tr><td>パブリック</td><td>パブリック、AZ ごとに 1 つ</td><td>0.0.0.0/0 → インターネットゲートウェイ</td><td>インターネット向け ALB/NLB、NAT ゲートウェイ</td></tr>
<tr><td>アプリケーション</td><td>プライベート</td><td>0.0.0.0/0 → NAT ゲートウェイ</td><td>EC2、ECS タスク、Lambda</td></tr>
<tr><td>データ</td><td>プライベート（分離）</td><td>インターネットへのルートなし</td><td>RDS、Aurora、ElastiCache</td></tr></table>
<p>セキュリティグループは<b>ステートフル</b>で、インスタンスレベルに適用され、他のセキュリティグループを参照できます（データ層はアプリ層のセキュリティグループからのみ許可）。ネットワーク ACL は<b>ステートレス</b>で、サブネットレベルに適用され、許可ルールと拒否ルールの両方を持てます。</p>
<p><b>NAT ゲートウェイ</b>は 5 Gbps をサポートし、最大 100 Gbps まで自動的にスケールします。ゾーン NAT ゲートウェイは 1 つの AZ 内に存在するため、<b>AZ ごとに NAT ゲートウェイを 1 つ</b>配置します。こうすれば 1 つの AZ の障害で他の AZ の外向き通信が失われず、AZ 間のデータ転送料金も避けられます。（現在のドキュメントには、複数の AZ に自動で拡張する<i>リージョナル NAT ゲートウェイ</i>もあります。）IPv6 の外向き通信には<b>Egress-Only インターネットゲートウェイ</b>を使います。</p>
<p>プライベートサブネットから S3 と DynamoDB へのアクセスは、NAT ゲートウェイではなく<b>ゲートウェイエンドポイント</b>（無料）を経由させるべきです。より速く、より安くなります（レッスン 3-10）。</p>

<h3>3 種類のロードバランサー</h3>
<table><tr><th></th><th>Application Load Balancer</th><th>Network Load Balancer</th><th>Gateway Load Balancer</th></tr>
<tr><td>OSI レイヤー</td><td>7（HTTP/HTTPS、gRPC、WebSocket）</td><td>4（TCP、UDP、TLS）</td><td>3（すべての IP パケット、GENEVE ポート 6081）</td></tr>
<tr><td>ルーティングの基準</td><td>パス、ホスト、ヘッダー、メソッド、クエリ文字列、送信元 IP</td><td>ポート/プロトコル</td><td>—</td></tr>
<tr><td>ターゲット</td><td>インスタンス、IP、Lambda、コンテナ</td><td>インスタンス、IP、ALB</td><td>仮想アプライアンス（ファイアウォール、IDS/IPS）</td></tr>
<tr><td>強み</td><td>マイクロサービス、高度なルーティング、認証、WAF</td><td>毎秒数百万リクエスト、超低レイテンシー、AZ ごとの<b>静的 IP</b>（Elastic IP を割り当て可能）</td><td>サードパーティーのトラフィック検査アプライアンスを透過的に挿入</td></tr></table>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>ALB は手紙の中身を読んで正しい部署に回す受付係です。NLB は高速ベルトコンベアで、手紙は開けずに宛先だけを見てとにかく速く運びます。GWLB は、すべての荷物が必ず通過する保安検査場です。</p>
</div>

<h3>負荷分散の戦略</h3>
<ul>
<li><b>ALB のアルゴリズム</b>: ラウンドロビン（デフォルト）。<b>最小未処理リクエスト（least outstanding requests）</b>は最も空いているターゲットにリクエストを送り、リクエストの処理時間のばらつきが大きいときに適しています。加重ランダムもあります。</li>
<li><b>クロスゾーン負荷分散</b>: ALB ではロードバランサーレベルで常に有効、NLB と GWLB では<b>デフォルトで無効</b>です。AZ ごとのターゲット数が不均等なままクロスゾーンが無効だと、台数の少ない AZ のターゲットに負荷が集中します。</li>
<li><b>スティッキーセッション</b>（Cookie）はユーザーを 1 つのターゲットに固定します。セッションをローカルに保持するアプリには便利ですが、負荷が偏り、スケールインの妨げになります。セッションは ElastiCache や DynamoDB に外出しするほうが適切です。</li>
<li>ALB の<b>重み付きターゲットグループ</b>で、新バージョンへトラフィックを割合で振り分けます（ブルー/グリーン、カナリア）。</li>
<li><b>ヘルスチェック</b>で正常なターゲットにだけ送信し、<b>Connection Draining</b>（登録解除の遅延）でスケールイン時に処理中のリクエストを完了させます。</li>
</ul>
<p>素早い選び方: HTTP/HTTPS、URL ベースのルーティング、多数のサービスを持つコンテナ → <b>ALB</b>。TCP/UDP、ゲーム、IoT、パートナーが許可リストに登録するための静的 IP、極めて高い性能、PrivateLink のフロント → <b>NLB</b>。サードパーティーのファイアウォール → <b>GWLB</b>。</p>

<h3>Amazon CloudFront: エッジでのキャッシュ</h3>
<p><b>CloudFront</b> は CDN です。世界中の<b>エッジロケーション</b>のネットワークを通じてコンテンツを配信し、静的コンテンツをキャッシュするとともに、動的コンテンツも高速化します（オリジンへの接続を最適化）。オリジンには S3 バケットや任意の HTTP サーバー（ALB、EC2、オンプレミス）を指定できます。</p>
<ul>
<li>パスごとの<b>キャッシュビヘイビア</b>: <code>/static/*</code> は長い TTL、<code>/api/*</code> はキャッシュしない。</li>
<li><b>キャッシュヒット率</b>を上げる: 本当に必要なヘッダー、Cookie、クエリ文字列だけをキャッシュキーに含めます。</li>
<li><b>Origin Shield</b>: オリジンの前にキャッシュ層を 1 つ追加し、オリジンの負荷を減らします。</li>
<li><b>オリジングループ</b>: プライマリオリジンに障害が起きるとセカンダリオリジンに自動で切り替えます。</li>
<li>CloudFront Functions や Lambda@Edge でエッジでコードを実行できます。</li>
</ul>

<h3>AWS Global Accelerator: TCP/UDP の高速経路</h3>
<p><b>Global Accelerator</b> は、AWS のエッジネットワークからアドバタイズされる <b>2 つの静的なエニーキャスト IPv4 アドレス</b>を提供します。ユーザーは最寄りのエッジで AWS ネットワークに入り、<b>AWS グローバルネットワーク</b>を通って 1 つまたは複数のリージョンにあるエンドポイント（ALB、NLB、EC2、Elastic IP）に到達します。エンドポイントに障害が起きると、DNS キャッシュに左右されずに、ほぼ即座に正常なエンドポイントへトラフィックが切り替わります。</p>
<table><tr><th></th><th>CloudFront</th><th>Global Accelerator</th></tr>
<tr><td>仕組み</td><td>エッジでコンテンツをキャッシュ</td><td>キャッシュしない。アプリケーションへのネットワーク経路を最適化</td></tr>
<tr><td>プロトコル</td><td>HTTP/HTTPS</td><td>任意の TCP と UDP</td></tr>
<tr><td>アドレス</td><td>ドメイン名、IP は変わる</td><td>固定の静的 IP 2 つ</td></tr>
<tr><td>向いている用途</td><td>ウェブサイト、画像、動画、キャッシュ可能な API</td><td>ゲーム、VoIP、IoT、キャッシュできない API、静的 IP が必要な場合、マルチリージョンの高速フェイルオーバー</td></tr></table>

<h3>Route 53: DNS レイヤーでのルーティング</h3>
<table><tr><th>ルーティングポリシー</th><th>使う場面</th></tr>
<tr><td><b>レイテンシー</b></td><td>アプリケーションが複数のリージョンにあり、レイテンシーが最も低いリージョンにユーザーを送る</td></tr>
<tr><td><b>位置情報</b></td><td>ユーザーの場所に基づく: 国別のコンテンツ、コンプライアンス</td></tr>
<tr><td><b>地理的近接性</b></td><td>リソースの場所に基づき、対象エリアをずらす（バイアス）ことができる</td></tr>
<tr><td><b>加重</b></td><td>比率で振り分け: 新バージョンのテスト</td></tr>
<tr><td><b>フェイルオーバー</b></td><td>アクティブ/パッシブ</td></tr>
<tr><td><b>複数値回答</b></td><td>正常なレコードを最大 8 つランダムに返す</td></tr></table>
<p>レイテンシールーティングは<i>レイテンシー</i>で、位置情報ルーティングは<i>地理的な場所</i>で選びます。この 2 つは必ずしも一致しません。</p>

<h3>リソースをどこに配置するか</h3>
<ul>
<li>頻繁に通信し合うコンポーネント: 低レイテンシーと AZ 間料金の回避のために<b>同じ AZ</b>（またはクラスタープレイスメントグループ）に置きます。ただし高可用性には<b>複数の AZ</b> が必要なので、問題の要件に応じて判断します。</li>
<li>ユーザーが 1 つの国に集中している: 最も近いリージョンを選びます。グローバル: 静的コンテンツは CloudFront 経由、アプリケーションはマルチリージョン + Route 53 レイテンシールーティングまたは Global Accelerator。</li>
<li>リージョンのない都市のユーザーが 1 桁ミリ秒のレイテンシーを必要とする: Local Zones。</li>
</ul>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon の VPC は CIDR 10.20.0.0/16 を使い、3 つの AZ にわたって 3 層に分割しています。コンテナ用に十分な IP を確保するため、アプリ用サブネットはそれぞれ /20 です。ALB は <code>/api/orders/*</code> と <code>/api/menu/*</code> を別々の ECS サービスにルーティングします。ケーキの写真は CloudFront で配信します。一方、店舗の POS システムは純粋な TCP 接続を使い、提携銀行は IP の許可リスト登録を求めています。そこで Minh は Elastic IP 付きの NLB を使い、東京リージョンに展開するときに Global Accelerator を追加しました。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「path-based / host-based routing」「HTTP」「microservices」→ <b>ALB</b>。</li>
<li>「static IP」「TCP/UDP」「millions of requests per second」「ultra-low latency」→ <b>NLB</b>。</li>
<li>「third-party virtual firewall appliances」「inspect all traffic」→ <b>Gateway Load Balancer</b>。</li>
<li>「cache static content globally」→ <b>CloudFront</b>。「non-HTTP」「UDP gaming」「two static IPs」「fast regional failover」→ <b>Global Accelerator</b>。</li>
<li>「route users to the Region with lowest latency」→ <b>Route 53 レイテンシールーティング</b>。</li>
<li>「private subnets need outbound internet」→ AZ ごとの <b>NAT ゲートウェイ</b>。</li>
</ul></div>
`,summary:["VPC の CIDR は /16 から /28 まで。各サブネットは 1 つの AZ に属し、5 つのアドレスが予約されます。重複しない CIDR を選び、将来の余裕を残します。","3 層構成: パブリック（ALB、NAT ゲートウェイ）、プライベートのアプリ層、プライベートのデータ層。NAT ゲートウェイは AZ ごとに 1 つで、最大 100 Gbps までスケールします。","ALB（レイヤー 7）はコンテンツでルーティング、NLB（レイヤー 4）は TCP/UDP・静的 IP・極めて高い性能向け、GWLB（レイヤー 3）は仮想セキュリティアプライアンス向けです。","クロスゾーン: ALB は常に有効、NLB/GWLB はデフォルトで無効。処理時間が不均等なら最小未処理リクエストを使い、スティッキーセッションへの依存は避けます。","CloudFront はエッジで HTTP コンテンツをキャッシュし、Global Accelerator は 2 つの静的エニーキャスト IP を提供して TCP/UDP の経路を最適化し、リージョン間で高速にフェイルオーバーします。","Route 53 のレイテンシールーティングはレイテンシーが最も低いリージョンにユーザーを送り、位置情報ルーティングはユーザーの場所に基づきます。"],terms:[["subnet tier","サブネットの層（パブリック、アプリ、データ）"],["CIDR block","VPC/サブネットの IP アドレス範囲"],["NAT gateway","プライベートサブネットがインターネットに出るためのゲートウェイ"],["path-based routing","URL パスに基づくルーティング（ALB）"],["cross-zone load balancing","AZ をまたいだ負荷分散"],["sticky sessions","ユーザーを同じターゲットに固定すること"],["least outstanding requests","最も空いているターゲットに送る方式"],["edge location","ユーザーの近くにある CloudFront の接続拠点"],["cache hit ratio","キャッシュから応答されたリクエストの割合"],["anycast static IP","多数のエッジからアドバタイズされる静的 IP"],["latency-based routing","レイテンシーに基づく DNS ルーティング"]]};
L.course["3-10"]={title:"ハイブリッド接続とマルチ VPC 接続: VPN、Direct Connect、PrivateLink、Transit Gateway",goals:["AWS Site-to-Site VPN、AWS Client VPN、AWS Direct Connect を帯域幅、安定性、導入までの時間で比較する","高速で冗長性もあるハイブリッド接続を設計する","多数の VPC を接続するときに VPC ピアリング、AWS Transit Gateway、AWS PrivateLink から選ぶ","ゲートウェイエンドポイントとインターフェイスエンドポイントを使い、インターネットを経由せずに AWS のサービスにアクセスする"],html:`
<h3>オンプレミスと AWS をつなぐ 3 つの方法</h3>
<table><tr><th></th><th>Site-to-Site VPN</th><th>Direct Connect</th><th>Client VPN</th></tr>
<tr><td>接続するもの</td><td>社内ネットワーク ↔ VPC</td><td>社内ネットワーク ↔ AWS</td><td>個々のユーザーの端末 ↔ VPC</td></tr>
<tr><td>伝送路</td><td>IPsec、通常はインターネット経由</td><td>専用線、インターネットサービスプロバイダーを経由しない</td><td>インターネット経由の TLS（OpenVPN）</td></tr>
<tr><td>帯域幅</td><td>トンネルあたり最大 1.25 Gbps</td><td>専用接続: 1、10、100、400 Gbps、ホスト型接続: 50 Mbps～25 Gbps</td><td>ユーザーの回線しだい</td></tr>
<tr><td>安定性</td><td>インターネットに依存</td><td>安定しており、レイテンシーが一定</td><td>インターネットに依存</td></tr>
<tr><td>利用開始までの時間</td><td>短い（設定すればすぐ使える）</td><td>長い（物理回線の敷設/借用が必要）</td><td>短い</td></tr>
<tr><td>暗号化</td><td>標準で暗号化（IPsec）</td><td><b>デフォルトでは暗号化されない</b></td><td>標準で暗号化</td></tr></table>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>VPN は公道を走る装甲車です。安全ですぐに使えますが、渋滞には巻き込まれます。Direct Connect は専用レーンを借りるようなもので、速くて安定していますが、道路の完成を待つ必要があり、デフォルトでは車は装甲されていません。</p>
</div>

<h3>AWS Site-to-Site VPN</h3>
<ul>
<li>各 VPN 接続には冗長化のために<b>2 つのトンネル</b>があり、仮想プライベートゲートウェイ（1 つの VPC）または Transit Gateway（多数の VPC）で終端します。</li>
<li>標準のトンネルは最大 <b>1.25 Gbps</b> です。それ以上が必要なら、VPN を <b>Transit Gateway</b> にアタッチし、<b>ECMP</b> で複数のトンネルを束ねます（BGP による動的ルーティングが必要）。現在のドキュメントには、Transit Gateway/Cloud WAN のアタッチメント向けに最大 5 Gbps の Large Bandwidth Tunnel もあります。</li>
<li><b>高速化された Site-to-Site VPN</b> は Global Accelerator を使って最寄りのエッジでトラフィックを AWS ネットワークに取り込み、インターネットの影響を減らします。Transit Gateway にアタッチされた VPN でのみサポートされます。</li>
</ul>

<h3>AWS Direct Connect</h3>
<ul>
<li><b>専用接続</b>: 1、10、100、400 Gbps の専用物理ポート。<b>ホスト型接続</b>: パートナー経由で 50 Mbps から 25 Gbps まで。</li>
<li><b>仮想インターフェイス（VIF）</b>: <i>プライベート</i> VIF はプライベート IP で VPC に接続し、<i>パブリック</i> VIF は AWS のパブリックサービス（S3 など）に接続し、<i>トランジット</i> VIF は Direct Connect ゲートウェイ経由で Transit Gateway に接続します。</li>
<li><b>Direct Connect ゲートウェイ</b>: グローバルなリソースで、1 つの接続から複数のリージョンの VPC に到達できます。</li>
<li><b>LAG</b> は同じ速度の複数の専用接続を 1 つの論理接続に束ねます。</li>
<li><b>暗号化</b>: Direct Connect 上で Site-to-Site VPN（IPsec）を実行するか、MACsec を使います。</li>
</ul>
<p><b>冗長性</b>: 最も高いレベルは、<b>複数の Direct Connect ロケーション</b>の別々のデバイスで終端する個別の接続です。試験でよく出るコスト効率の高いパターンは、<b>Direct Connect をプライマリ、Site-to-Site VPN をバックアップ</b>にする構成です。</p>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「今週中に接続が必要」→ VPN。Direct Connect は導入に時間がかかるためです。「安定したスループット、一定のレイテンシー、毎日の大量データ転送が必要」→ Direct Connect。「Direct Connect 上で暗号化が必要」→ VPN または MACsec を追加します。Direct Connect 自体は暗号化されません。</p>
</div>

<h3>AWS Client VPN</h3>
<p><b>Client VPN</b> はユーザー単位の VPN（リモートワークの従業員向け）です。フルマネージドで、OpenVPN ベースのクライアントを使い、接続ユーザー数に応じて自動でスケールします。ユーザーは VPC 内のリソースに加え、その VPC に接続されたオンプレミスネットワークにもアクセスできます。オフィスのネットワーク全体をつなぐ Site-to-Site VPN と混同しないでください。</p>

<h3>多数の VPC の接続: ピアリングか Transit Gateway か</h3>
<table><tr><th></th><th>VPC ピアリング</th><th>AWS Transit Gateway</th></tr>
<tr><td>モデル</td><td>VPC のペアごと</td><td>ハブアンドスポーク: すべての VPC、VPN、Direct Connect を 1 つのハブに接続</td></tr>
<tr><td>推移的ルーティング</td><td><b>不可</b>: A–B と B–C があっても A から C には届かない</td><td>可能。Transit Gateway のルートテーブルで制御</td></tr>
<tr><td>規模</td><td>少数の VPC。n 個の VPC をフルメッシュにすると n(n−1)/2 本の接続が必要</td><td>非常に多くの VPC。Transit Gateway 間のリージョン間ピアリング</td></tr>
<tr><td>コスト</td><td>接続に時間料金はかからない</td><td>アタッチメントごと、処理データ量ごとに課金</td></tr></table>
<p>問題文に「VPC の数が急速に増える」「一元管理」「オンプレミスからすべての VPC に到達する必要がある」「ルーティングを簡素化」とあれば → <b>Transit Gateway</b>。固定的に接続する 2～3 個の VPC を最小コストで → <b>VPC ピアリング</b>。1 つの VPC のサブネットを複数のアカウントで共有する（AWS RAM による VPC 共有）のも、VPC の数を減らす別の方法です。</p>

<h3>AWS PrivateLink と VPC エンドポイント</h3>
<p><b>AWS PrivateLink</b> は、VPC からサービスへのプライベートな接続を、そのサービスが VPC 内にあるかのように提供します。インターネットゲートウェイ、NAT、パブリック IP は不要です。</p>
<table><tr><th>種類</th><th>対象サービス</th><th>仕組み</th><th>料金</th></tr>
<tr><td><b>ゲートウェイエンドポイント</b></td><td><b>Amazon S3 と DynamoDB</b> のみ</td><td>ルートテーブルにルート（プレフィックスリスト）を追加</td><td>無料</td></tr>
<tr><td><b>インターフェイスエンドポイント</b>（PrivateLink）</td><td>ほとんどの AWS のサービス、自社のサービス、パートナーのサービス</td><td>サブネット内のプライベート IP を持つ ENI。VPN/Direct Connect 経由でオンプレミスからもアクセス可能</td><td>時間単位と GB 単位</td></tr></table>
<p>PrivateLink を使うと、ピアリングのようにネットワーク全体を開放することなく、<b>1 つのサービスを公開</b>（NLB の背後に置いてエンドポイントサービスを作成）して数百の VPC や顧客に提供でき、<b>CIDR の重複も気にする必要がありません</b>。原則: <i>ネットワーク同士</i>をつなぐなら → ピアリング/Transit Gateway、<i>1 つのサービス</i>を共有するなら → PrivateLink。</p>

<h3>将来を見据えたネットワーク: スケールを前提に設計する</h3>
<ul>
<li>すべての VPC、すべてのリージョン、オンプレミスについて、重複しない CIDR を最初から計画します。</li>
<li>Transit Gateway をハブにし、Direct Connect ゲートウェイ + トランジット VIF で 1 本の Direct Connect を多数の VPC、多数のリージョンで共用します。</li>
<li>ハイブリッドの帯域幅は LAG（Direct Connect）または ECMP（Transit Gateway 上の VPN）で増やします。</li>
<li>共有サービス（共有サービス VPC）は PrivateLink または Transit Gateway で公開します。</li>
</ul>

<h3>早見表</h3>
<table><tr><th>要件</th><th>選択</th></tr>
<tr><td>暗号化されたハイブリッド接続、すぐに使える、低コスト</td><td>Site-to-Site VPN</td></tr>
<tr><td>大きな帯域幅、安定、一定のレイテンシー</td><td>Direct Connect（+ バックアップに VPN）</td></tr>
<tr><td>リモートの従業員から VPC へ</td><td>Client VPN</td></tr>
<tr><td>プライベートサブネットの EC2 から S3 を読み取る、インターネットを経由しない、最も安い</td><td>ゲートウェイエンドポイント</td></tr>
<tr><td>他の AWS のサービス（SQS、KMS、ECR など）の API をプライベートに呼び出す</td><td>インターフェイスエンドポイント</td></tr>
<tr><td>SaaS サービスを顧客の VPC にプライベートに提供する</td><td>PrivateLink（NLB + エンドポイントサービス）</td></tr>
<tr><td>数十の VPC + オンプレミス</td><td>Transit Gateway</td></tr></table>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>中央のケーキ工場は毎晩 2 TB のオーブンのセンサーデータを AWS に送り、オンプレミスの ERP システムは社内 API を絶えず呼び出しています。Minh は 1 Gbps の Direct Connect をプライマリ、Site-to-Site VPN をバックアップとして構成し、どちらも Transit Gateway に接続しました。この Transit Gateway には製品チームの 12 個の VPC も接続されています。顧客のロイヤルティポイント計算サービスは PrivateLink で配送パートナーに公開しており、パートナーからは 1 つのエンドポイントだけが見え、BanhNgon のネットワークは見えません。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「consistent network performance」「dedicated」「large data transfers」→ <b>Direct Connect</b>。</li>
<li>「quickly」「encrypted over the internet」「low cost」→ <b>Site-to-Site VPN</b>。「backup for Direct Connect」→ VPN。</li>
<li>「remote employees」→ <b>Client VPN</b>。</li>
<li>「many VPCs」「transitive」「central hub」→ <b>Transit Gateway</b>。</li>
<li>「expose a service privately to other VPCs/accounts」「overlapping CIDRs」→ <b>PrivateLink</b>。</li>
<li>「private access to S3/DynamoDB at no additional cost」→ <b>ゲートウェイエンドポイント</b>。</li>
</ul></div>
`,summary:["Site-to-Site VPN: IPsec、2 つのトンネル、トンネルあたり最大 1.25 Gbps、すぐに導入できます。帯域幅は Transit Gateway 上の ECMP で増やします。","Direct Connect: 専用線、専用接続 1/10/100/400 Gbps、ホスト型接続 50 Mbps～25 Gbps。安定していますが、デフォルトでは暗号化されず、導入に時間がかかります。","よくあるパターン: Direct Connect をプライマリ + VPN をバックアップ。最大の冗長性は複数のロケーションでの複数の接続です。","VPC ピアリングは推移的ではなく少数の VPC 向け、Transit Gateway は多数の VPC とオンプレミスのハブです。","ゲートウェイエンドポイント（無料）は S3 と DynamoDB 専用、インターフェイスエンドポイント（PrivateLink）は他のほとんどのサービスと自社サービス向けです。","PrivateLink はネットワーク全体を開放せずに 1 つのサービスを共有でき、CIDR の重複の影響を受けません。"],terms:[["Site-to-Site VPN","社内ネットワークと VPC をつなぐ IPsec VPN"],["dedicated connection","専用の物理ポートを持つ Direct Connect 接続"],["hosted connection","パートナー経由で提供される Direct Connect 接続"],["virtual interface (VIF)","Direct Connect 上の仮想インターフェイス"],["Direct Connect gateway","1 つの接続を複数のリージョンにつなぐグローバルなゲートウェイ"],["transitive routing","中間のネットワークを経由する推移的なルーティング"],["hub-and-spoke","ハブアンドスポーク型のモデル（Transit Gateway）"],["gateway endpoint","ルートテーブル経由で S3 と DynamoDB に接続する VPC エンドポイント"],["interface endpoint","ENI 型の VPC エンドポイント（PrivateLink）"],["ECMP","帯域幅を束ねる等コストマルチパスルーティング"],["consistent network performance","安定して一定のネットワーク性能"]]};
L.course["3-11"]={title:"データの取り込みと変換: Kinesis、Firehose、Glue、Athena、Lake Formation、データレイク",goals:["頻度に応じてデータ取り込みのパターンを選ぶ: リアルタイム、ほぼリアルタイム、バッチ","Kinesis Data Streams、Amazon Data Firehose、Managed Service for Apache Flink、Amazon MSK を区別する","AWS Glue でデータを変換する（.csv から .parquet への変換を含む）","Glue Data Catalog と AWS Lake Formation を使って S3 上にデータレイクを構築し、保護する","分析と可視化のサービスを選ぶ: Athena、Redshift、EMR、OpenSearch、Amazon Quick"],html:`
<h3>頻度がアーキテクチャを決める</h3>
<table><tr><th>取り込みパターン</th><th>レイテンシー</th><th>サービス</th></tr>
<tr><td><b>リアルタイムストリーミング</b></td><td>1 秒未満～数秒</td><td>Kinesis Data Streams、Amazon MSK（+ Lambda、Managed Service for Apache Flink）</td></tr>
<tr><td><b>ほぼリアルタイム</b></td><td>数秒～数分</td><td>Amazon Data Firehose</td></tr>
<tr><td>スケジュールによる<b>バッチ</b></td><td>時間、日</td><td>AWS Glue ジョブ、DataSync、AWS DMS、Transfer Family、S3 へのアップロード</td></tr>
<tr><td><b>1 回限りの大容量</b></td><td>日、週</td><td>DataSync、Snow Family（レッスン 3-4）</td></tr></table>
<p>問題文を読むときは 3 つに下線を引きます。<b>頻度</b>（リアルタイムか毎晩か）、<b>サイズ/速度</b>（毎秒何 MB か、何 TB か）、<b>誰が使うか</b>（1 つの保存先か、多数のアプリケーションか）です。</p>

<h3>Amazon Kinesis Data Streams</h3>
<p><b>Kinesis Data Streams</b> はレコードのストリームをリアルタイムで取り込んで保存します。書き込んでから読み取れるまでは通常 1 秒未満です。複数のコンシューマーアプリケーションが同じストリームを読み取り、保持期間内であれば<b>再生（リプレイ）</b>できます。</p>
<ul>
<li>ストリームは<b>シャード</b>で構成されます。各シャードは書き込みが最大 <b>1 MB/秒または 1,000 レコード/秒</b>、読み取りが最大 <b>2 MB/秒</b>です。順序は各シャード内で（パーティションキーごとに）保たれます。</li>
<li><b>キャパシティモード</b>: <i>オンデマンド</i>は自動でスケールし、シャード数の計算が不要です。<i>プロビジョンド</i>ではシャード数を自分で選びます。</li>
<li><b>保持期間</b>: デフォルトは <b>24 時間</b>で、最大 <b>365 日</b>まで延長できます。</li>
<li><b>拡張ファンアウト</b>: 各コンシューマーがシャードあたり最大 2 MB/秒を専有できます。多数のコンシューマーが同時に読み取り、低レイテンシーが必要なときに使います。</li>
<li>コンシューマー: Lambda（イベントソースマッピング）、EC2/コンテナ上の KCL アプリケーション、Managed Service for Apache Flink、Firehose。</li>
</ul>
<p>書き込み時に <code>ProvisionedThroughputExceeded</code> エラー → シャードを追加（またはオンデマンドに切り替え）し、均等に分散するパーティションキーを選びます。</p>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>Kinesis Data Streams は回転寿司です。お皿（レコード）は流れ続け、多くのお客さん（コンシューマー）が同じレーンから取り、お皿はしばらくレーンに残るので、遅れてきた人も取れます。SQS は整理券のようなもので、1 つの番号は 1 人の店員だけが対応し、終わったら破棄されます。</p>
</div>

<h3>Amazon Data Firehose</h3>
<p><b>Amazon Data Firehose</b>（以前は Kinesis Data Firehose と呼ばれることが多かったサービス）は、ストリーミングデータを送信先へ<b>配信</b>するフルマネージドサービスです。コンシューマーアプリケーションを書く必要も、シャードを管理する必要もありません。送信先: <b>Amazon S3、Amazon Redshift、Amazon OpenSearch Service、Splunk、Apache Iceberg テーブル、HTTP エンドポイント</b>、および一部のパートナー。</p>
<ul>
<li>サイズまたは時間（主な送信先では 0～900 秒）で<b>バッファリング</b>してからバッチで書き込みます → ほぼリアルタイム。</li>
<li>配信前に Lambda でレコードを<b>変換</b>します。</li>
<li><b>レコード形式の変換</b>: Glue Data Catalog のスキーマを使い、S3 に書き込む前に JSON を <b>Apache Parquet または ORC</b> に変換します。</li>
<li>圧縮、暗号化、データ内のキーによる動的パーティショニング。</li>
</ul>
<table><tr><th></th><th>Kinesis Data Streams</th><th>Amazon Data Firehose</th></tr>
<tr><td>役割</td><td>データを保存し、多数のコンシューマーに処理させる</td><td>保存/分析の送信先へ配信する</td></tr>
<tr><td>レイテンシー</td><td>リアルタイム</td><td>ほぼリアルタイム（バッファあり）</td></tr>
<tr><td>リプレイ</td><td>可能</td><td>不可</td></tr>
<tr><td>運用</td><td>モード/シャードの選択、コンシューマーの作成</td><td>ほぼ不要</td></tr></table>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「クリックストリームを運用上のオーバーヘッドを最小限に抑えて S3 に取り込む」→ Firehose。「複数のアプリケーションが同じデータを数百ミリ秒以内に処理し、再読み込みもできる必要がある」→ Kinesis Data Streams。この 2 つはよく組み合わせて使われます。Streams が受け取り、Firehose が Streams から読み取って S3 に配信します。</p>
</div>

<h3>ストリーム処理: Flink、MSK、Kinesis Video Streams</h3>
<ul>
<li><b>Amazon Managed Service for Apache Flink</b>（旧称 Kinesis Data Analytics）: Apache Flink アプリケーション（Java、Scala、Python、SQL）を実行し、時間ウィンドウでのストリーム分析、異常検出、継続的な集計を行います。</li>
<li><b>Amazon MSK</b>: マネージド型の Apache Kafka です。問題文に <b>Kafka</b> が出てくるときや、既存の Kafka アプリケーションをそのまま使う必要があるときに選びます。MSK Serverless ならキャパシティ管理は不要です。</li>
<li><b>Amazon Kinesis Video Streams</b>: カメラやデバイスからのライブ映像を AWS に取り込み、再生、分析、ML に使います。<i>動画</i>のストリーム → Data Streams ではなくこのサービスです。</li>
</ul>

<h3>AWS Glue: サーバーレス ETL と形式変換</h3>
<p><b>AWS Glue</b> はサーバーレスのデータ統合サービスです。</p>
<ul>
<li><b>Glue Data Catalog</b>: Athena、Redshift Spectrum、EMR が共通で使う一元的なメタデータリポジトリ（データベース、テーブル、スキーマ、パーティション）。</li>
<li><b>クローラー</b>: データ（S3、JDBC）をスキャンしてスキーマを推論し、テーブルを Data Catalog に書き込みます。</li>
<li><b>ETL ジョブ</b>（Spark または Python シェル）: 読み取り、変換、書き込みを行います。典型的な用途は <b>.csv/JSON から .parquet への変換</b>、圧縮、日付によるパーティショニングです。</li>
<li><b>ジョブブックマーク</b>: 処理済みのデータを記憶し、次回の実行では新しいデータだけを処理します。</li>
<li>Glue ストリーミング ETL は Kinesis/Kafka から読み取ります。<b>Glue DataBrew</b> はコード不要の視覚的なデータ準備ツールです。</li>
</ul>
<p><b>なぜ Parquet なのか</b>: Parquet と ORC は<b>列指向</b>（カラムナー）形式です。クエリは必要な列だけを読み取り、圧縮効率も高くなります。スキャンしたデータ量で課金される Athena では、CSV を Parquet に変換してパーティション分割すると、<b>より速く</b>、<b>より安く</b>なります。</p>
<div class="flow"><span>S3 上の生の CSV</span><span>Glue クローラー → Data Catalog</span><span>Glue ETL ジョブ → Parquet、日付でパーティション分割</span><span>Athena / Redshift Spectrum / Amazon Quick</span></div>

<h3>クエリと処理: Athena、Redshift、EMR、OpenSearch</h3>
<table><tr><th>サービス</th><th>選ぶ場面</th></tr>
<tr><td><b>Amazon Athena</b></td><td>S3 上で直接実行するアドホックな SQL、サーバーレス、クエリごとの課金。他のデータソースへのフェデレーテッドクエリ</td></tr>
<tr><td><b>Amazon Redshift</b></td><td>複雑な BI、多数のユーザー、繰り返し実行するクエリ向けのデータウェアハウス。S3 から並列の COPY でロード、Kinesis/MSK からのストリーミング取り込み、Spectrum で S3 を読み取り</td></tr>
<tr><td><b>Amazon EMR</b></td><td>Spark/Hadoop/Hive が必要、クラスターを制御したい、既存のコードで非常に大規模な処理を行う。クラスターを管理したくなければ EMR Serverless</td></tr>
<tr><td><b>AWS Glue</b></td><td>運用が最も少ないサーバーレス ETL</td></tr>
<tr><td><b>Amazon OpenSearch Service</b></td><td>検索、ほぼリアルタイムのログ分析、運用ダッシュボード</td></tr>
<tr><td><b>AWS Lambda</b></td><td>イベント駆動の軽い変換（S3 の新しいファイル、ストリームからのレコード）</td></tr></table>
<p>Athena の最適化: データを<b>パーティション分割</b>し、<b>列指向形式</b>を使い、<b>圧縮</b>し、小さなファイルが多くなりすぎないようにします。</p>

<h3>データレイクと AWS Lake Formation</h3>
<p><b>データレイク</b>は <b>Amazon S3</b> 上の一元的なリポジトリで、生データと処理済みデータをあらゆる形式で保存し、ストレージとコンピューティングを分離します。通常は raw → cleaned/curated → analytics のようにゾーンを分けます。</p>
<p><b>AWS Lake Formation</b> は、データレイクの構築、ガバナンス、<b>セキュリティ</b>を一元的に行えるようにします。サービスごとにバケットポリシーや IAM ポリシーを個別に書く代わりに、Data Catalog のテーブルに対してデータベースのような権限（GRANT）を付与し、<b>列、行、セル</b>のレベル（column-、row-、cell-level）まで細かく制御できます。<b>LF-Tags</b> によるタグベースのアクセス制御や、アカウント間の共有も可能です。これらの権限は Athena、Redshift Spectrum、EMR、Glue、Amazon Quick で一貫して適用されます。</p>
<p>データレイクのセキュリティには、SSE-KMS による暗号化、パブリックアクセスのブロック、S3 用の VPC エンドポイント、CloudTrail によるアクセスの記録も含まれます。</p>

<h3>可視化: Amazon Quick</h3>
<p><b>Amazon Quick</b> は現在の試験ガイドで使われている名称で、以前 <b>Amazon QuickSight</b> と呼ばれていた BI サービスです（現在の AWS ドキュメントでは AWS Quick と呼ばれ、ダッシュボード機能は Quick Sight です）。サーバーレスで、Athena、Redshift、RDS、S3、OpenSearch などからインタラクティブなダッシュボードを作成できます。インメモリエンジンの <b>SPICE</b> により、毎回データソースにクエリしなくてもダッシュボードが高速に表示されます。行レベルのセキュリティや、アプリケーションへのダッシュボードの埋め込みにも対応しています。問題文に「business users」「interactive dashboards」「visualize」とあれば → Amazon Quick。ログに対する運用ダッシュボード → OpenSearch Dashboards。</p>
<p><b>AWS Data Exchange</b>: サードパーティーのデータ（市場、天気など）を検索、サブスクライブして利用でき、S3/Redshift に直接取り込めます。</p>

<h3>取り込みポイントのセキュリティ</h3>
<ul>
<li>VPC 内のプロデューサーは <b>インターフェイス VPC エンドポイント</b>（PrivateLink）経由で Kinesis/Firehose に送信し、インターネットゲートウェイや NAT は不要です。</li>
<li>転送中は TLS で暗号化し、保存時は Kinesis Data Streams、Firehose、S3 で <b>KMS によるサーバー側の暗号化</b>を使います。</li>
<li>プロデューサー/コンシューマーごとに最小権限の IAM ロールを使い、外部デバイスには長期的なキーを渡さず、API Gateway や Transfer Family 経由で送信させます。</li>
</ul>

<div class="box example"><b>🍰 例: BanhNgon</b>
<p>アプリでケーキが閲覧・注文されるたびにイベントが発生します。アプリはそれを Kinesis Data Streams（オンデマンド）に送ります。Lambda 関数がストリームを読み取って「人気のケーキ」を数秒以内に更新し、Firehose が同じストリームを読み取って JSON を Parquet に変換し、日付ごとに S3 に書き込みます。毎晩 Glue ジョブがデータを統合してクレンジングします。マーケティングチームは Athena でクエリし、Amazon Quick でダッシュボードを見ます。Lake Formation により、顧客の電話番号の列はカスタマーケアチーム以外の全員から隠されています。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>「real-time」「multiple consumers」「replay」「ordered by key」→ <b>Kinesis Data Streams</b>。</li>
<li>「deliver streaming data to S3/Redshift/OpenSearch」「near real-time」「no code / least operational overhead」→ <b>Amazon Data Firehose</b>。</li>
<li>「Apache Kafka」→ <b>Amazon MSK</b>。「Apache Flink / windowed analytics on streams」→ <b>Managed Service for Apache Flink</b>。</li>
<li>「convert .csv to .parquet」「serverless ETL」「discover schema」→ <b>AWS Glue</b>（ジョブ、クローラー）。</li>
<li>「ad hoc SQL on S3」「serverless」「no infrastructure」→ <b>Athena</b>。</li>
<li>「fine-grained (column/row-level) access to the data lake」→ <b>Lake Formation</b>。</li>
<li>「dashboards for business users」→ <b>Amazon Quick</b>。</li>
</ul></div>
`,summary:["頻度で選びます: リアルタイム → Kinesis Data Streams/MSK、ほぼリアルタイム → Amazon Data Firehose、バッチ → Glue、DataSync、DMS。","Kinesis Data Streams: 各シャードは書き込み 1 MB/秒または 1,000 レコード/秒、読み取り 2 MB/秒。保持期間はデフォルト 24 時間、最大 365 日。複数のコンシューマーとリプレイに対応します。","Firehose は S3、Redshift、OpenSearch、Splunk などにデータを配信し、バッファリング、Lambda による変換、JSON から Parquet/ORC への変換を行います。","Glue: クローラーがスキーマを推論して Data Catalog に登録し、サーバーレスの ETL ジョブが CSV を Parquet に変換し、ジョブブックマークで新しいデータだけを処理します。","Athena は S3 上でサーバーレスの SQL を実行します。パーティション分割、列指向形式、圧縮でクエリが速く、安くなります。","Lake Formation はデータレイクの権限を列、行、セルのレベルまで一元管理します。ダッシュボードには Amazon Quick（旧 QuickSight）を使います。","安全な取り込み: インターフェイス VPC エンドポイント、TLS、KMS による暗号化、最小権限の IAM ロール。"],terms:[["data ingestion","データの取り込み"],["near real-time","ほぼリアルタイム（数秒～数分）"],["shard","Kinesis Data Streams のキャパシティの単位"],["enhanced fan-out","コンシューマーごとに専有できる読み取りスループット"],["buffering","配信前にデータをバッチにまとめること"],["ETL","抽出、変換、ロード"],["crawler","スキーマを推論する Glue のスキャナー"],["Data Catalog","Glue の一元的なメタデータリポジトリ"],["columnar format","列単位で保存する形式（Parquet、ORC）"],["data lake","S3 上の生データと処理済みデータのリポジトリ"],["fine-grained access control","列/行レベルまでのきめ細かなアクセス制御"],["ad hoc query","事前に定義していないその場のクエリ"]]};

})();
