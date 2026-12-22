/* Bài học — module 5: Thực hành (lab). */
(window.CLF.course = window.CLF.course || []).push(
// ───────────────────────── 5-1 ─────────────────────────
  {
    id: "5-1",
    module: 5,
    title: "Lab 1: Hàng rào chi phí cho người thiết kế (Budgets, tags, Cost Explorer)",
    mins: 30,
    goals: [
      "Tạo budget có cảnh báo theo chi phí thực tế và chi phí dự báo trong AWS Budgets",
      "Gắn tag cho tài nguyên và kích hoạt chúng thành cost allocation tags",
      "Dùng AWS Cost Explorer để xem chi phí theo dịch vụ và theo tag",
      "Nối từng thao tác với các câu hỏi về công cụ quản lý chi phí trong domain 4"
    ],
    html: `
<h3>Vì sao làm lab này trước?</h3>
<p>Bốn lab của module 5 đều <b>tùy chọn</b>: đề SAA-C03 không bắt bạn bấm Console. Nhưng tự tay làm một lần giúp bạn nhớ rất lâu những chi tiết mà đề hay hỏi. Lab 1 dựng "hàng rào chi phí" cho chính tài khoản bạn sẽ dùng ở ba lab sau, nên hãy làm nó đầu tiên.</p>
<p>Về mặt thi cử, lab này phủ nhóm kiến thức lặp lại ở cả bốn task của domain 4: <b>AWS cost management tools</b> (AWS Budgets, AWS Cost Explorer, AWS Cost and Usage Report) và <b>cost allocation tags</b>. Bài 4-1 dạy lý thuyết; ở đây bạn nhìn thấy chúng thật.</p>
<p>Lưu ý chung cho mọi lab: <b>giao diện Console thay đổi khá thường xuyên</b>. Hãy tìm theo tên chức năng, đừng tìm theo vị trí nút bấm.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Ba công cụ trong lab này giống ba thứ trong ví tiền của bạn. <b>AWS Budgets</b> là tin nhắn ngân hàng báo "bạn sắp tiêu quá mức đã đặt". <b>Cost allocation tags</b> là thói quen ghi chú mỗi khoản chi thuộc về việc gì (ăn uống, đi lại, học hành). <b>Cost Explorer</b> là biểu đồ cuối tháng cho thấy tiền đã đi đâu. Thiếu ghi chú thì biểu đồ chỉ nói được "tiêu nhiều", không nói được "tiêu cho việc gì".</p>
</div>

<h3>Chi phí và chuẩn bị</h3>
<p><b>Mô hình Free Tier hiện nay.</b> Với tài khoản mới, AWS Free Tier dựa trên <b>credit</b>: bạn nhận một khoản credit khi đăng ký, có thể nhận thêm khi hoàn thành một số hoạt động, và chọn một trong hai gói:</p>
<table>
<tr><th></th><th>Free plan</th><th>Paid plan</th></tr>
<tr><td>Tính tiền</td><td>Không phát sinh phí trong lúc dùng</td><td>Trả theo mức dùng cho phần vượt credit, hoặc cho dịch vụ không áp dụng credit</td></tr>
<tr><td>Thời hạn</td><td>Kết thúc sau <b>6 tháng</b> hoặc khi hết credit, tùy điều nào đến trước</td><td>Tài khoản không đóng khi hết credit</td></tr>
<tr><td>Khi hết hạn</td><td>Tài khoản tự đóng; AWS giữ dữ liệu <b>90 ngày</b>, trong thời gian đó có thể nâng cấp lên Paid plan để tiếp tục</td><td>Không áp dụng</td></tr>
<tr><td>Phạm vi dịch vụ</td><td>Một số dịch vụ và tính năng chọn lọc (ví dụ không mua được Savings Plans, Reserved Instances)</td><td>Mọi dịch vụ và tính năng</td></tr>
<tr><td>Ưu đãi Always Free</td><td>Có</td><td>Có, kèm các bản dùng thử ngắn hạn</td></tr>
</table>
<p>Tài khoản tạo trước khi AWS áp dụng mô hình này theo điều khoản Free Tier cũ. Số credit, thời hạn và danh sách dịch vụ có thể thay đổi, nên hãy <b>đọc trang AWS Free Tier chính thức</b> trước khi làm lab, đừng dựa vào blog cũ.</p>
<p><b>Chi phí của lab này:</b> theo dõi budget và nhận thông báo trong AWS Budgets <b>không tính phí</b>. Chỉ các tính năng nâng cao mới có phí: budget có gắn action (từ budget thứ ba trở đi) và budget report gửi định kỳ. Xem chi phí trên giao diện Cost Explorer không tính phí; gọi Cost Explorer <b>API</b> thì tính phí theo request. Gắn tag và kích hoạt cost allocation tag không tính phí. Lab này không dùng action, report hay API.</p>
<p><b>Chuẩn bị:</b></p>
<ul>
<li>Một tài khoản AWS với một danh tính quản trị dùng hằng ngày (không dùng root user). Nếu bạn dùng IAM user hoặc role mà trang Billing báo không có quyền, root user phải bật <b>IAM access to the Billing and Cost Management console</b> một lần trong phần cài đặt tài khoản.</li>
<li>Một địa chỉ email để nhận cảnh báo.</li>
<li>Tài khoản đứng riêng (standalone) hoặc management account của một organization. Tài khoản thành viên không vào được trang quản lý cost allocation tags.</li>
</ul>

<h3>Các bước thực hành</h3>
<h4>Phần A: Tạo hai budget cảnh báo</h4>
<ol>
<li>Mở <b>Billing and Cost Management</b>, chọn <b>Budgets</b> ở thanh bên, chọn <b>Create budget</b>.</li>
<li>Ở <b>Budget setup</b>, chọn <b>Use a template (simplified)</b>. Chọn mẫu <b>Zero spend budget</b>: budget này báo cho bạn ngay khi chi tiêu vượt giới hạn của Free Tier. Nhập email nhận cảnh báo rồi tạo.</li>
<li>Tạo budget thứ hai với mẫu <b>Monthly cost budget</b>: nhập một số tiền nhỏ mà bạn chấp nhận được cho việc học và email nhận cảnh báo. Mẫu này báo khi bạn <b>vượt</b> hoặc <b>được dự báo sẽ vượt</b> số tiền đó.</li>
<li>Mở budget vừa tạo và xem phần cảnh báo. Mỗi cảnh báo có một ngưỡng (theo phần trăm hoặc số tiền tuyệt đối) và một kiểu so sánh: <b>Actual</b> (chi phí đã phát sinh) hoặc <b>Forecasted</b> (chi phí dự báo).</li>
<li>Bấm <b>Create budget</b> một lần nữa và lần này chọn <b>Customize (advanced)</b> chỉ để <b>xem</b>, không cần tạo: bạn sẽ thấy các loại budget khác như usage budget, Savings Plans và reservation (utilization, coverage). Thoát ra mà không lưu.</li>
</ol>
<p><b>Quan sát:</b> thông tin trong AWS Budgets được cập nhật tối đa <b>ba lần mỗi ngày</b>, và có độ trễ giữa lúc phát sinh chi phí và lúc bạn nhận thông báo. Vì vậy budget là <b>cảnh báo</b>, không phải cầu dao ngắt tức thì: chi phí có thể vượt ngưỡng trước khi email tới.</p>

<h4>Phần B: Gắn tag và kích hoạt cost allocation tags</h4>
<ol>
<li>Tạo một tài nguyên rỗng để có thứ mà gắn tag: mở <b>Amazon S3</b>, tạo một general purpose bucket với tên bất kỳ còn trống (ví dụ <code>banhngon-lab-cost-</code> kèm vài ký tự ngẫu nhiên), giữ mọi cài đặt mặc định. Bucket rỗng không phát sinh phí lưu trữ.</li>
<li>Trong lúc tạo (hoặc ở tab <b>Properties</b> của bucket sau khi tạo), thêm hai tag: <code>project</code> = <code>banhngon-lab</code> và <code>env</code> = <code>lab</code>.</li>
<li>Quay lại <b>Billing and Cost Management</b>, chọn <b>Cost allocation tags</b>. Ở tab user-defined, tìm hai tag key <code>project</code> và <code>env</code>.</li>
<li>Nếu chưa thấy: bình thường. Sau khi bạn gắn tag cho tài nguyên, có thể mất tới <b>24 giờ</b> để tag key xuất hiện trên trang này. Quay lại vào hôm sau.</li>
<li>Khi đã thấy, chọn hai tag key và bấm <b>Activate</b>. Trạng thái đổi ngay, nhưng Cost Explorer và các báo cáo có thể mất tới 24 giờ để cập nhật.</li>
<li>Xem thêm tab AWS-generated: ở đó có tag <code>aws:createdBy</code> do AWS tự gắn để ghi lại ai tạo tài nguyên. Loại tag này cũng phải được activate thì mới dùng được trong báo cáo chi phí.</li>
</ol>
<p><b>Quan sát:</b> tag key bạn kích hoạt áp dụng cho mọi tag value dùng chung key đó. Tag chỉ có ý nghĩa với chi phí <b>từ lúc được kích hoạt</b> trở đi, nên tổ chức nào cũng nên định chuẩn tag sớm.</p>

<h4>Phần C: Xem chi phí trong Cost Explorer</h4>
<ol>
<li>Trong <b>Billing and Cost Management</b>, chọn <b>Cost Explorer</b>. Lần đầu mở, bấm <b>Launch Cost Explorer</b> để bật. (Nếu bạn đã tạo budget ở phần A, AWS Budgets có thể đã bật Cost Explorer giúp bạn.)</li>
<li>Dữ liệu của tháng hiện tại có sau khoảng <b>24 giờ</b>; phần còn lại mất thêm vài ngày. Nếu biểu đồ còn trống, làm tiếp các bước sau vào hôm khác.</li>
<li>Đặt khoảng thời gian là tháng này, <b>Granularity</b> = Daily, <b>Group by</b> = <b>Service</b>. Bạn thấy chi phí chia theo dịch vụ.</li>
<li>Đổi <b>Group by</b> sang <b>Tag</b> và chọn key <code>project</code> (chỉ chọn được sau khi tag đã được activate). Chi phí của tài nguyên chưa gắn tag nằm ở nhóm không có tag.</li>
<li>Thử bộ lọc (Filters) theo <b>Region</b> hoặc <b>Usage type</b>, rồi lưu lại thành một report nếu muốn.</li>
<li>Tìm mục <b>Cost Anomaly Detection</b> ở thanh bên: khi bạn bật Cost Explorer, AWS tự cấu hình sẵn một monitor cho các dịch vụ AWS và gửi tóm tắt hằng ngày khi phát hiện chi tiêu bất thường.</li>
</ol>
<p><b>Quan sát:</b> Cost Explorer hiển thị dữ liệu của tối đa <b>13 tháng</b> gần nhất và có thêm phần dự báo. Dữ liệu được làm mới ít nhất mỗi 24 giờ. Sau khi bật, bạn không tắt Cost Explorer được nữa (và cũng không cần, vì giao diện không tính phí).</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Hóa đơn AWS của BánhNgon tháng này tăng mạnh mà không ai biết vì đâu. Minh mở Cost Explorer, group by Service: phần tăng nằm ở Amazon EC2. Group by tag <code>project</code>: gần hết thuộc về <code>khuyen-mai-trung-thu</code>, một môi trường thử nghiệm bị bỏ quên sau mùa lễ. Minh tắt môi trường đó, rồi đặt cho mỗi dự án một budget hằng tháng lọc theo tag <code>project</code>, cảnh báo ở mức dự báo vượt. Lần sau, email sẽ tới trước khi hóa đơn tới. Còn khi phòng tài chính cần dữ liệu chi tiết tới từng tài nguyên theo giờ để đưa vào công cụ phân tích riêng, Minh bật AWS Cost and Usage Report xuất ra S3.</p>
</div>

<h3>Ba công cụ, ba câu hỏi khác nhau</h3>
<table>
<tr><th>Bạn cần</th><th>Công cụ</th><th>Ghi nhớ</th></tr>
<tr><td>Được <b>báo trước</b> khi chi phí hoặc mức dùng vượt ngưỡng; theo dõi utilization và coverage của Reserved Instances, Savings Plans</td><td><b>AWS Budgets</b></td><td>Cảnh báo qua email hoặc Amazon SNS; theo actual hoặc forecasted; có thể gắn action</td></tr>
<tr><td><b>Xem và phân tích</b> chi phí đã phát sinh, theo dịch vụ, tài khoản, tag; xem dự báo</td><td><b>AWS Cost Explorer</b></td><td>Biểu đồ, bộ lọc, group by; giao diện miễn phí</td></tr>
<tr><td>Dữ liệu <b>chi tiết nhất</b> để đưa vào Amazon Athena, Amazon Redshift hoặc công cụ BI</td><td><b>AWS Cost and Usage Report</b></td><td>Xuất file vào S3; bài 4-1 nói về tên gọi và định dạng hiện nay</td></tr>
<tr><td>Chia chi phí theo dự án, đội, môi trường</td><td><b>Cost allocation tags</b></td><td>Phải <b>activate</b> trong Billing thì mới hiện trong báo cáo</td></tr>
<tr><td>Phát hiện chi tiêu <b>bất thường</b> không biết trước ngưỡng</td><td>AWS Cost Anomaly Detection</td><td>Dùng machine learning; khác với budget có ngưỡng cố định</td></tr>
</table>

<h3>Budget action: khi cảnh báo chưa đủ</h3>
<p>Bạn không cần tạo trong lab, nhưng nên biết: một budget có thể gắn <b>action</b> chạy khi vượt ngưỡng, ví dụ tự gắn một IAM policy chặn việc tạo thêm tài nguyên trong tài khoản. Đề thi dùng chi tiết này để phân biệt "chỉ thông báo" (budget alert) với "tự động ngăn chi tiêu thêm" (budget action). Hai budget đầu tiên có gắn action được miễn phí; từ budget thứ ba có action trở đi mới tính phí.</p>

<h3>Bẫy và liên hệ đề thi</h3>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li><b>Gắn tag xong là thấy ngay trong Cost Explorer.</b> Sai: phải activate tag trong Billing, tag có thể mất tới 24 giờ mới hiện ra để activate, rồi báo cáo mất tới 24 giờ nữa để cập nhật.</li>
<li><b>Budget chặn được chi tiêu.</b> Budget alert chỉ thông báo. Muốn tự động can thiệp phải cấu hình budget action.</li>
<li><b>Budget báo tức thì.</b> Dữ liệu cập nhật vài lần mỗi ngày, nên luôn có độ trễ.</li>
<li><b>Nhầm Cost Explorer với Cost and Usage Report.</b> Cost Explorer để xem nhanh bằng biểu đồ; Cost and Usage Report là dữ liệu thô chi tiết nhất để tự phân tích.</li>
<li><b>Tài khoản thành viên tự activate tag.</b> Chỉ management account (hoặc tài khoản đứng riêng) mới vào được trang quản lý cost allocation tags.</li>
</ul>
</div>

<div class="box exam"><b>🎯 Liên hệ đề thi</b>
<ul>
<li>"Notify when costs are <b>forecasted</b> to exceed…" → AWS Budgets với cảnh báo forecasted.</li>
<li>"Alert when Reserved Instance / Savings Plans <b>utilization drops</b>" → utilization budget trong AWS Budgets.</li>
<li>"Track costs by department / project" → cost allocation tags (activate) + Cost Explorer hoặc Cost and Usage Report.</li>
<li>"Visualize spending trends over the past months" → AWS Cost Explorer.</li>
<li>"Most granular billing data, query with Athena" → AWS Cost and Usage Report.</li>
<li>"Automatically restrict provisioning when budget exceeded" → budget action.</li>
</ul>
</div>

<h3>Dọn dẹp tài nguyên</h3>
<div class="box trap"><b>⚠️ Dọn dẹp cuối lab</b>
<ul>
<li><b>Giữ lại</b> hai budget cảnh báo: chúng không tính phí và bảo vệ bạn trong các lab sau. Chỉ xóa nếu bạn đóng tài khoản.</li>
<li>Xóa bucket S3 rỗng đã tạo ở phần B (chọn bucket, <b>Delete</b>, gõ tên để xác nhận), trừ khi bạn muốn dùng lại nó ở lab 2.</li>
<li>Có thể để nguyên các cost allocation tag đã activate; chúng không phát sinh phí. Nếu muốn gọn, chọn tag key và bấm <b>Deactivate</b>.</li>
<li>Nếu bạn đã lưu report trong Cost Explorer để thử, xóa hoặc giữ đều được; report đã lưu không tính phí.</li>
<li>Kiểm tra lại: bạn <b>không</b> tạo budget report gửi định kỳ và <b>không</b> gắn action nào cho budget.</li>
</ul></div>
`,
    summary: [
      "AWS Budgets cảnh báo theo chi phí thực tế hoặc dự báo, qua email hoặc SNS; dữ liệu cập nhật vài lần mỗi ngày nên luôn có độ trễ.",
      "Theo dõi budget và nhận thông báo không tính phí; budget action (từ budget thứ ba) và budget report mới có phí.",
      "Cost allocation tags phải được activate trong Billing; tag mất tới 24 giờ để xuất hiện, activate có hiệu lực ngay, báo cáo mất tới 24 giờ để cập nhật.",
      "Cost Explorer: xem, lọc, group by Service hoặc Tag; dữ liệu tới 13 tháng; giao diện miễn phí, API tính phí theo request.",
      "Chọn công cụ theo câu hỏi: báo trước → Budgets; phân tích bằng biểu đồ → Cost Explorer; dữ liệu chi tiết nhất → Cost and Usage Report.",
      "Free Tier hiện nay dựa trên credit với Free plan (không phát sinh phí, tối đa 6 tháng) và Paid plan (trả phần vượt credit)."
    ],
    terms: [
      ["Cost budget", "Budget theo chi phí: đặt mức tiền và nhận cảnh báo khi tới gần hoặc vượt"],
      ["Zero spend budget", "Mẫu budget báo ngay khi chi tiêu vượt giới hạn Free Tier"],
      ["Forecasted alert", "Cảnh báo dựa trên chi phí dự báo, tới trước khi chi phí thật vượt ngưỡng"],
      ["Budget action", "Hành động tự chạy khi budget vượt ngưỡng, ví dụ gắn IAM policy chặn tạo tài nguyên"],
      ["Cost allocation tag", "Tag đã được activate trong Billing để chia chi phí theo dự án, đội, môi trường"],
      ["AWS-generated tag", "Tag do AWS tự gắn (ví dụ aws:createdBy); cũng phải activate mới dùng trong báo cáo"],
      ["Group by", "Cách nhóm dữ liệu trong Cost Explorer: theo Service, Region, Tag, tài khoản…"],
      ["Cost Anomaly Detection", "Tính năng dùng machine learning phát hiện chi tiêu bất thường"],
      ["Free plan / Paid plan", "Hai gói tài khoản của mô hình Free Tier dựa trên credit"]
    ]
  },
// ───────────────────────── 5-2 ─────────────────────────
  {
    id: "5-2",
    module: 5,
    title: "Lab 2: S3 versioning, storage classes và lifecycle rule",
    mins: 30,
    goals: [
      "Bật S3 Versioning và quan sát version, delete marker, cách khôi phục object",
      "Chọn storage class cho object và hiểu các khoản phí tối thiểu đi kèm",
      "Tạo một lifecycle rule có transition, expiration và dọn noncurrent version",
      "Làm rỗng và xóa đúng cách một bucket đã bật versioning"
    ],
    html: `
<h3>Lab này cho bạn thấy gì?</h3>
<p>Amazon S3 xuất hiện ở cả bốn domain của đề SAA-C03: bảo vệ dữ liệu (domain 1), độ bền và khôi phục (domain 2), hiệu năng lưu trữ (domain 3) và nhất là tối ưu chi phí lưu trữ (domain 4, task 4.1). Ba tính năng trong lab này là ba thứ đề hỏi nhiều nhất về S3: <b>versioning</b>, <b>storage classes</b> và <b>lifecycle</b>.</p>
<p>Bạn chỉ cần vài file văn bản nhỏ. Lab không cần EC2, không cần mạng riêng.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p><b>Versioning</b> giống tính năng "lịch sử phiên bản" của một file tài liệu trực tuyến: mỗi lần lưu đè, bản cũ không mất mà nằm phía sau; bấm xóa cũng chỉ là che file đi. <b>Storage class</b> giống chỗ cất đồ: ngăn kéo bàn làm việc (lấy ngay, đắt chỗ), tủ cuối phòng, hay kho ở ngoại ô (rẻ, lấy lâu). <b>Lifecycle rule</b> là người quản kho tự động: "đồ để quá 30 ngày thì chuyển xuống tủ, quá 90 ngày thì đưa ra kho, bản nháp cũ quá 30 ngày thì hủy".</p>
</div>

<h3>Chi phí và chuẩn bị</h3>
<ul>
<li>Lab dùng vài object cỡ vài KB và vài chục request, nên mức dùng rất nhỏ. Tài khoản Free plan dùng credit; tài khoản Paid plan trả theo mức dùng thực tế.</li>
<li><b>Đừng tải file lớn</b> và <b>đừng để bucket lại</b> sau lab: khi bật versioning, mỗi version là một object được tính phí lưu trữ đầy đủ.</li>
<li><b>Không đưa object thật vào các lớp lưu trữ lạnh</b> trong lab. Các lớp như S3 Standard-IA, S3 Glacier Flexible Retrieval có <b>thời gian lưu tối thiểu</b> và <b>kích thước tính phí tối thiểu</b>; xóa sớm vẫn bị tính đủ. Ở phần B bạn chỉ thử với một file tí hon và hiểu rõ điều đó.</li>
<li>Chọn một Region gần bạn và dùng nó cho cả lab.</li>
</ul>

<h3>Các bước thực hành</h3>
<h4>Phần A: Tạo bucket và bật versioning</h4>
<ol>
<li>Mở <b>Amazon S3</b>, chọn <b>Create bucket</b>, loại <b>General purpose</b>. Đặt tên (3 đến 63 ký tự, chữ thường, số, dấu gạch ngang), ví dụ <code>banhngon-lab-s3-</code> kèm vài ký tự ngẫu nhiên.</li>
<li>Đọc lướt các cài đặt mặc định trước khi bấm tạo, vì đây đều là kiến thức thi: <b>Object Ownership</b> = Bucket owner enforced (ACL bị tắt); cả bốn cài đặt <b>Block Public Access</b> đều bật; mã hóa mặc định <b>SSE-S3</b>; <b>Bucket Versioning</b> = Disable.</li>
<li>Lần này đổi <b>Bucket Versioning</b> thành <b>Enable</b> rồi tạo bucket. (Với bucket có sẵn, bạn bật ở tab <b>Properties</b>.)</li>
<li>Trên máy, tạo file <code>menu.txt</code> với một dòng "Menu v1". Tải lên bucket (<b>Upload</b>).</li>
<li>Sửa file thành "Menu v2" và tải lên lại <b>cùng tên</b>. Lặp lại với "Menu v3".</li>
<li>Trong danh sách object, bật công tắc <b>Show versions</b>. Bạn thấy ba version của <code>menu.txt</code>, mỗi version có một <b>Version ID</b> riêng; bản mới nhất là <b>current version</b>, hai bản còn lại là <b>noncurrent versions</b>.</li>
<li>Tắt <b>Show versions</b>, chọn <code>menu.txt</code> và <b>Delete</b>. Object biến mất khỏi danh sách.</li>
<li>Bật lại <b>Show versions</b>: ba version vẫn còn nguyên, phía trên có thêm một <b>delete marker</b>. S3 không xóa gì cả; nó chỉ chèn một delete marker làm current version.</li>
<li>Khôi phục: chọn riêng dòng delete marker và <b>Delete</b> nó (lần này Console yêu cầu gõ "permanently delete"). Tắt Show versions: <code>menu.txt</code> hiện lại với nội dung v3.</li>
<li>Quay về bản cũ: bật Show versions, chọn version v1, <b>Download</b> để xem nội dung. Muốn v1 thành current, bạn tải nó lên lại (hoặc copy version đó đè lên chính object).</li>
</ol>
<p><b>Quan sát:</b> xóa không kèm Version ID chỉ tạo delete marker; xóa <b>có</b> Version ID là xóa vĩnh viễn version đó. Đây là lý do versioning chống được xóa nhầm và ghi đè nhầm.</p>

<h4>Phần B: Storage class của object</h4>
<ol>
<li>Tạo file <code>hoa-don-cu.txt</code> thật nhỏ. Bấm <b>Upload</b>, thêm file, mở rộng mục <b>Properties</b> và xem danh sách <b>Storage class</b>. Đọc các cột mô tả: số Availability Zone, thời gian lưu tối thiểu, kích thước tính phí tối thiểu.</li>
<li>Chọn <b>Standard-IA</b> cho file này rồi tải lên. Trong danh sách object, cột <b>Storage class</b> hiện Standard-IA, còn <code>menu.txt</code> là Standard.</li>
<li>Vậy storage class là thuộc tính của <b>từng object</b>, không phải của bucket: một bucket chứa được object ở nhiều lớp khác nhau.</li>
<li>Chọn <code>hoa-don-cu.txt</code>, vào <b>Actions</b> và tìm <b>Edit storage class</b>: bạn có thể đổi lớp thủ công cho từng object. Không cần đổi; chỉ cần biết nó ở đâu.</li>
</ol>
<p><b>Quan sát và ghi nhớ:</b> file vài KB của bạn bị tính phí như một object <b>128 KB</b> ở Standard-IA, và nếu xóa trước <b>30 ngày</b> vẫn bị tính đủ 30 ngày. Với một file tí hon thì số tiền không đáng kể, nhưng với hàng triệu file nhỏ thì đây chính là cái bẫy chi phí mà đề thi hay gài.</p>

<h4>Phần C: Tạo lifecycle rule</h4>
<ol>
<li>Mở bucket, chọn tab <b>Management</b>, bấm <b>Create lifecycle rule</b>.</li>
<li>Đặt tên rule, ví dụ <code>hoa-don-va-ban-cu</code>.</li>
<li>Phạm vi (scope): chọn <b>Limit the scope of this rule using one or more filters</b> và nhập prefix <code>hoa-don/</code>. Xem thêm rằng bạn cũng lọc được theo <b>object tag</b> và theo kích thước object. (Chọn áp dụng cho mọi object thì phải tích ô xác nhận.)</li>
<li>Ở <b>Lifecycle rule actions</b>, tích các ô sau và điền:
<ul>
<li><b>Transition current versions of objects between storage classes</b>: Standard-IA sau 30 ngày; thêm một transition nữa: Glacier Flexible Retrieval sau 90 ngày.</li>
<li><b>Permanently delete noncurrent versions of objects</b>: 30 ngày sau khi object thành noncurrent; có thể giữ lại một số version mới nhất.</li>
<li><b>Expire current versions of objects</b>: 365 ngày sau khi tạo.</li>
<li><b>Delete expired object delete markers or incomplete multipart uploads</b>: tích xóa incomplete multipart uploads sau 7 ngày.</li>
</ul></li>
<li>Xem phần tóm tắt dạng dòng thời gian ở cuối trang: nó vẽ lại vòng đời của current version và noncurrent version theo rule bạn vừa khai. Bấm <b>Create rule</b>.</li>
<li>Tạo "thư mục" <code>hoa-don/</code> và tải một file nhỏ vào đó để rule có đối tượng áp dụng.</li>
</ol>
<p><b>Quan sát:</b> bạn sẽ <b>không</b> thấy object chuyển lớp trong buổi lab, vì rule tính theo ngày và S3 Lifecycle chạy không đồng bộ, không cam kết thời điểm hoàn tất. Điều cần mang về là <b>cách khai rule</b> và dòng thời gian. Rule áp dụng cho cả object đã có lẫn object thêm vào sau. Mỗi lần lifecycle chuyển lớp cho một object là một transition request có tính phí.</p>

<h3>Storage class nào cho trường hợp nào?</h3>
<table>
<tr><th>Kiểu truy cập</th><th>Lớp phù hợp</th><th>Điểm cần nhớ</th></tr>
<tr><td>Thường xuyên, cần ngay</td><td>S3 Standard</td><td>Mặc định; không có phí lấy dữ liệu, không có thời gian lưu tối thiểu</td></tr>
<tr><td>Không đoán được hoặc thay đổi theo thời gian</td><td>S3 Intelligent-Tiering</td><td>Tự chuyển tầng theo mẫu truy cập; có phí giám sát theo object</td></tr>
<tr><td>Ít truy cập nhưng khi cần phải có ngay</td><td>S3 Standard-IA</td><td>Có phí lấy dữ liệu; tối thiểu 30 ngày và 128 KB</td></tr>
<tr><td>Ít truy cập, <b>tạo lại được</b> nếu mất</td><td>S3 One Zone-IA</td><td>Chỉ một AZ, rẻ hơn Standard-IA</td></tr>
<tr><td>Lưu trữ lâu dài, hiếm khi đọc nhưng cần trong mili giây</td><td>S3 Glacier Instant Retrieval</td><td>Tối thiểu 90 ngày</td></tr>
<tr><td>Archive, chấp nhận chờ vài phút tới vài giờ</td><td>S3 Glacier Flexible Retrieval</td><td>Tối thiểu 90 ngày; phải restore trước khi đọc</td></tr>
<tr><td>Archive rẻ nhất, chấp nhận chờ nhiều giờ</td><td>S3 Glacier Deep Archive</td><td>Tối thiểu 180 ngày</td></tr>
</table>
<p>Lifecycle chỉ chuyển theo một chiều "thác nước" từ lớp nóng xuống lớp lạnh:</p>
<div class="flow"><span>S3 Standard</span><span>Standard-IA / Intelligent-Tiering</span><span>One Zone-IA</span><span>Glacier Instant Retrieval</span><span>Glacier Flexible Retrieval</span><span>Glacier Deep Archive</span></div>
<p>Mặc định, lifecycle <b>không chuyển object nhỏ hơn 128 KB</b> sang lớp khác, vì với object nhỏ, phí transition có thể lớn hơn tiền lưu trữ tiết kiệm được. Bài 4-2 phân tích kỹ cách so sánh các lớp.</p>

<h3>Versioning và lifecycle phải đi cùng nhau</h3>
<p>Versioning bảo vệ dữ liệu nhưng làm tăng dung lượng: lưu ba version nghĩa là trả tiền cho ba object. Nếu không có rule dọn dẹp, noncurrent version tích tụ mãi. Vì thế bucket bật versioning gần như luôn cần một lifecycle rule với hai hành động: <b>xóa vĩnh viễn noncurrent version</b> sau N ngày (hoặc chuyển chúng sang lớp rẻ hơn trước), và <b>xóa expired object delete marker</b> (delete marker không còn version nào phía sau).</p>
<table>
<tr><th>Trạng thái versioning</th><th>Ý nghĩa</th></tr>
<tr><td>Unversioned (mặc định)</td><td>Ghi đè và xóa là mất hẳn</td></tr>
<tr><td>Enabled</td><td>Mỗi lần ghi tạo version mới; xóa tạo delete marker</td></tr>
<tr><td>Suspended</td><td>Ngừng tạo version mới, nhưng các version cũ <b>vẫn còn</b> và vẫn tính phí</td></tr>
</table>
<p>Một khi đã bật, bucket <b>không bao giờ quay về trạng thái unversioned</b>; bạn chỉ có thể suspend.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon lưu ảnh sản phẩm và hóa đơn PDF trong S3. Một lần nhân viên ghi đè nhầm cả thư mục ảnh; nhờ versioning, Minh khôi phục trong vài phút. Nhưng ba tháng sau hóa đơn lưu trữ tăng gấp đôi: mỗi lần đội thiết kế sửa ảnh, bản cũ vẫn nằm lại. Minh thêm lifecycle rule: noncurrent version bị xóa sau 30 ngày, chỉ giữ ba bản gần nhất. Với hóa đơn, luật yêu cầu giữ nhiều năm nhưng hầu như không ai mở lại sau quý đầu: rule chuyển <code>hoa-don/</code> sang Standard-IA sau 30 ngày, sang Glacier Flexible Retrieval sau 90 ngày. Ảnh thumbnail (file nhỏ, tạo lại được từ ảnh gốc) thì Minh để nguyên ở S3 Standard, vì chuyển file nhỏ sang lớp IA không tiết kiệm được gì.</p>
</div>

<h3>Bẫy và liên hệ đề thi</h3>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li><b>"Tắt versioning để ngừng trả tiền cho bản cũ."</b> Không tắt được, chỉ suspend được, và các version cũ vẫn tính phí cho tới khi bạn xóa chúng (thường bằng lifecycle).</li>
<li><b>"Delete là xóa."</b> Trên bucket bật versioning, Delete thông thường chỉ thêm delete marker; dung lượng không giảm.</li>
<li><b>Chuyển hàng triệu file nhỏ sang IA để tiết kiệm.</b> Kích thước tính phí tối thiểu 128 KB và phí transition theo request có thể làm tốn hơn.</li>
<li><b>Chuyển sang lớp lạnh rồi xóa sớm.</b> Vẫn bị tính đủ thời gian lưu tối thiểu (30, 90 hoặc 180 ngày tùy lớp).</li>
<li><b>Quên incomplete multipart uploads.</b> Các phần tải dở vẫn chiếm dung lượng và không hiện trong danh sách object; lifecycle rule dọn chúng.</li>
<li><b>Nhầm versioning với backup sang Region khác.</b> Versioning không bảo vệ khi mất cả Region; việc đó cần S3 Replication (học ở module 2).</li>
</ul>
</div>

<div class="box exam"><b>🎯 Liên hệ đề thi</b>
<ul>
<li>"Protect against accidental deletion / overwrite" → S3 Versioning (thêm MFA delete hoặc S3 Object Lock nếu đề yêu cầu chặt hơn).</li>
<li>"Data accessed frequently for 30 days, then rarely, must be kept for years, <b>most cost-effective</b>" → lifecycle rule chuyển sang Standard-IA rồi sang một lớp Glacier.</li>
<li>"Unknown or changing access patterns" → S3 Intelligent-Tiering.</li>
<li>"Infrequently accessed, <b>reproducible</b> data" → S3 One Zone-IA.</li>
<li>"Storage costs keep growing on a versioned bucket" → lifecycle rule cho noncurrent versions.</li>
<li>"Reduce cost of failed large uploads" → lifecycle rule xóa incomplete multipart uploads.</li>
</ul>
</div>

<h3>Dọn dẹp tài nguyên</h3>
<div class="box trap"><b>⚠️ Dọn dẹp cuối lab</b>
<ul>
<li>Bucket bật versioning <b>không xóa được</b> khi còn bất kỳ version hay delete marker nào. Chọn bucket trong danh sách, bấm <b>Empty</b>, gõ xác nhận: thao tác này xóa mọi object, <b>mọi version và delete marker</b>, và không hoàn tác được.</li>
<li>Sau khi Empty xong, chọn bucket và bấm <b>Delete</b>, gõ tên bucket để xác nhận. Lifecycle rule bị xóa cùng bucket.</li>
<li>Kiểm tra bằng cách bật <b>Show versions</b> trước khi Empty nếu bạn muốn tự thấy những gì còn lại (kể cả file ở Standard-IA của phần B: xóa trước 30 ngày vẫn bị tính đủ 30 ngày cho file tí hon đó).</li>
<li>Xóa luôn bucket rỗng của lab 1 nếu bạn đã giữ lại và không còn cần.</li>
<li>Xóa các file <code>menu.txt</code>, <code>hoa-don-cu.txt</code> trên máy nếu muốn.</li>
</ul></div>
`,
    summary: [
      "S3 Versioning mặc định tắt; khi bật, ghi đè tạo version mới và Delete chỉ chèn delete marker, nên khôi phục được.",
      "Đã bật thì không quay về unversioned, chỉ suspend; mọi version đều tính phí lưu trữ như một object riêng.",
      "Storage class là thuộc tính của từng object; chọn khi upload, đổi thủ công, hoặc để lifecycle rule tự chuyển.",
      "Lifecycle rule: transition theo chiều thác nước xuống lớp lạnh hơn, expiration, xóa noncurrent version, dọn delete marker và incomplete multipart uploads.",
      "Các lớp IA và Glacier có thời gian lưu tối thiểu (30, 90, 180 ngày) và IA tính tối thiểu 128 KB; file nhỏ, sống ngắn không nên chuyển.",
      "Muốn xóa bucket bật versioning phải Empty (xóa mọi version và delete marker) trước rồi mới Delete."
    ],
    terms: [
      ["Versioning", "Tính năng giữ nhiều phiên bản của cùng một object trong bucket"],
      ["Version ID", "Mã định danh riêng của từng version của một object"],
      ["Current / noncurrent version", "Phiên bản hiện hành và các phiên bản cũ nằm phía sau"],
      ["Delete marker", "Dấu đánh dấu xóa: che object đi mà không xóa các version của nó"],
      ["Storage class", "Lớp lưu trữ của object, quyết định giá, độ sẵn sàng và cách lấy dữ liệu"],
      ["Lifecycle rule", "Quy tắc tự chuyển lớp hoặc xóa object theo tuổi"],
      ["Transition", "Hành động lifecycle chuyển object sang storage class khác"],
      ["Expiration", "Hành động lifecycle xóa object (hoặc tạo delete marker) khi hết hạn"],
      ["Minimum storage duration", "Thời gian lưu tối thiểu bị tính phí của một storage class"],
      ["Incomplete multipart upload", "Lần tải nhiều phần bị bỏ dở; các phần đã tải vẫn tính phí"]
    ]
  },
// ───────────────────────── 5-3 ─────────────────────────
  {
    id: "5-3",
    module: 5,
    title: "Lab 3: VPC public/private và gateway endpoint tới S3 thay cho NAT gateway",
    mins: 40,
    goals: [
      "Dựng một VPC có public subnet và private subnet bằng trình tạo VPC and more",
      "Chứng minh instance trong private subnet không tới được S3 khi không có NAT hay endpoint",
      "Tạo gateway VPC endpoint cho S3 và đọc route mới trong route table",
      "Giải thích vì sao gateway endpoint là đáp án tiết kiệm hơn NAT gateway cho lưu lượng tới S3 và DynamoDB"
    ],
    html: `
<h3>Bài toán của lab</h3>
<p>Một câu hỏi kinh điển của domain 4 (task 4.4) và domain 1: "Các EC2 instance trong <b>private subnet</b> cần đọc ghi Amazon S3. Giải pháp nào <b>tiết kiệm nhất</b> và không đi qua internet?" Đáp án là <b>gateway VPC endpoint</b>. Trong lab này bạn tự tay thấy ba điều: private subnet không có đường ra thì gọi S3 bị treo; thêm gateway endpoint thì gọi được; và internet vẫn không tới được.</p>
<p>Lab cố ý <b>không tạo NAT gateway</b>: NAT gateway tính phí theo giờ và theo lượng dữ liệu xử lý. Bạn sẽ thấy vị trí của nó trong trình tạo VPC và bỏ qua.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Private subnet giống một phòng làm việc không có cửa ra đường. <b>NAT gateway</b> là thuê một người gác cổng đứng ở cửa chính, ai trong phòng muốn ra ngoài mua gì cũng nhờ người đó đi hộ: trả lương theo giờ và trả thêm theo số kiện hàng. <b>Gateway endpoint</b> là một cửa nội bộ mở thẳng sang kho S3 ngay trong tòa nhà: không tốn thêm tiền, nhưng cửa đó chỉ dẫn tới kho, không dẫn ra đường.</p>
</div>

<h3>Chi phí và chuẩn bị</h3>
<table>
<tr><th>Tài nguyên trong lab</th><th>Tính phí thế nào</th></tr>
<tr><td>VPC, subnet, route table, internet gateway, security group</td><td>Không tính phí riêng</td></tr>
<tr><td>Gateway VPC endpoint cho S3</td><td><b>Không có phí bổ sung</b></td></tr>
<tr><td>EC2 Instance Connect Endpoint</td><td>Không có phí bổ sung cho endpoint</td></tr>
<tr><td>Một EC2 instance loại <b>Free tier eligible</b> chạy khoảng một giờ</td><td>Tính theo thời gian chạy; Free plan trừ vào credit, Paid plan trừ credit rồi tính theo mức dùng. <b>Terminate ngay sau lab.</b></td></tr>
<tr><td>NAT gateway, Elastic IP, public IPv4 address</td><td><b>Có phí theo giờ.</b> Lab không tạo cái nào.</td></tr>
</table>
<ul>
<li>Làm cả lab trong <b>một Region</b>. Ghi lại mã Region (ví dụ <code>ap-southeast-1</code>) vì bạn sẽ gõ nó trong lệnh.</li>
<li>Chuẩn bị sẵn một bucket S3 bất kỳ trong tài khoản (có thể rỗng) để lệnh liệt kê có thứ mà hiện. Không có cũng được.</li>
<li>Dùng danh tính quản trị hằng ngày, không dùng root user.</li>
</ul>

<h3>Các bước thực hành</h3>
<h4>Phần A: Tạo VPC với một public subnet và một private subnet</h4>
<ol>
<li>Mở <b>VPC</b> console, chọn <b>Create VPC</b>, rồi chọn <b>VPC and more</b>.</li>
<li>Đặt tiền tố tên <code>banhngon-lab</code>. Giữ IPv4 CIDR mặc định <code>10.0.0.0/16</code>.</li>
<li><b>Number of Availability Zones</b>: 1. <b>Number of public subnets</b>: 1. <b>Number of private subnets</b>: 1.</li>
<li><b>NAT gateways</b>: chọn <b>None</b>. Đọc dòng ghi chú của Console rằng NAT gateway có chi phí.</li>
<li><b>VPC endpoints</b>: chọn <b>None</b>. Trình tạo có sẵn lựa chọn <b>S3 Gateway</b>, nhưng ta tạo endpoint bằng tay ở phần D để thấy rõ trước và sau.</li>
<li>Giữ hai tùy chọn DNS (DNS hostnames, DNS resolution) ở trạng thái bật. Xem sơ đồ xem trước bên phải rồi bấm <b>Create VPC</b>.</li>
<li>Mở VPC vừa tạo, chọn tab <b>Resource map</b>. Bạn thấy hai subnet nối tới hai route table khác nhau: route table của public subnet có route <code>0.0.0.0/0</code> tới <b>internet gateway</b>; route table của private subnet chỉ có route <code>local</code>.</li>
</ol>
<p><b>Quan sát:</b> thứ làm một subnet thành "public" không phải cái tên, mà là <b>route tới internet gateway</b> trong route table của nó.</p>

<h4>Phần B: IAM role và instance trong private subnet</h4>
<ol>
<li>Mở <b>IAM</b>, <b>Roles</b>, <b>Create role</b>. Trusted entity: <b>AWS service</b>, use case <b>EC2</b>. Gắn managed policy <code>AmazonS3ReadOnlyAccess</code>. Đặt tên <code>banhngon-lab-ec2-s3-read</code>.</li>
<li>Mở <b>EC2</b>, <b>Launch instance</b>. Tên <code>banhngon-lab-private</code>. AMI: <b>Amazon Linux 2023</b>. Instance type: chọn loại có nhãn <b>Free tier eligible</b>.</li>
<li>Key pair: chọn <b>Proceed without a key pair</b> (ta kết nối bằng EC2 Instance Connect, không cần key).</li>
<li>Ở <b>Network settings</b>, bấm Edit: chọn VPC <code>banhngon-lab</code>, chọn <b>private subnet</b>, <b>Auto-assign public IP</b> = Disable.</li>
<li>Tạo security group mới <code>banhngon-lab-sg</code> với một inbound rule: SSH (TCP 22), nguồn là CIDR của VPC <code>10.0.0.0/16</code>. Không mở cho <code>0.0.0.0/0</code>.</li>
<li>Mở <b>Advanced details</b>, ở <b>IAM instance profile</b> chọn role vừa tạo. Bấm <b>Launch instance</b>.</li>
</ol>
<p><b>Quan sát:</b> instance này không có public IP, nằm trong subnet không có đường ra internet. Nó nhận quyền đọc S3 qua <b>IAM role</b>, không có access key nào được lưu trên máy.</p>

<h4>Phần C: Kết nối bằng EC2 Instance Connect Endpoint và thử gọi S3</h4>
<ol>
<li>Làm sao SSH vào một máy không có public IP mà không dựng bastion host? Mở <b>VPC</b> console, <b>Endpoints</b>, <b>Create endpoint</b>. Chọn loại <b>EC2 Instance Connect Endpoint</b>, chọn VPC <code>banhngon-lab</code>, security group <code>banhngon-lab-sg</code>, và <b>private subnet</b>. Tạo và chờ trạng thái <b>Available</b> (mất vài phút).</li>
<li>Về <b>EC2</b>, chọn instance, bấm <b>Connect</b>. Ở tab <b>EC2 Instance Connect</b>, chọn <b>Connect using a Private IP</b>, chọn endpoint vừa tạo, bấm <b>Connect</b>. Một cửa sổ terminal mở trong trình duyệt.</li>
<li>Amazon Linux 2023 có sẵn AWS CLI. Gõ lệnh sau (thay mã Region của bạn):<br><code>aws s3 ls --region ap-southeast-1 --cli-connect-timeout 5 --cli-read-timeout 10</code></li>
<li>Lệnh <b>treo rồi báo lỗi timeout</b>. Instance có quyền IAM đầy đủ, nhưng không có <b>đường mạng</b> nào tới endpoint công khai của S3.</li>
<li>Thử internet: <code>curl -m 5 https://aws.amazon.com</code>. Cũng timeout.</li>
</ol>
<p><b>Quan sát:</b> quyền (IAM) và đường đi (network) là hai lớp độc lập; thiếu một trong hai là thất bại. Lỗi thiếu quyền trả về "Access Denied" ngay; lỗi thiếu đường mạng thì <b>treo</b>. Phân biệt được hai triệu chứng này rất có ích khi đọc đề lẫn khi đi làm.</p>

<h4>Phần D: Tạo gateway endpoint cho S3 và thử lại</h4>
<ol>
<li>Trong <b>VPC</b> console, <b>Endpoints</b>, <b>Create endpoint</b>. Loại: <b>AWS services</b>.</li>
<li>Ở ô tìm dịch vụ, lọc <b>Type = Gateway</b> và chọn <code>com.amazonaws.&lt;region&gt;.s3</code>. Để ý cùng tên dịch vụ S3 còn có một dòng Type = Interface; đừng chọn nhầm.</li>
<li>Chọn VPC <code>banhngon-lab</code>. Ở <b>Route tables</b>, tích route table của <b>private subnet</b>.</li>
<li><b>Policy</b>: giữ <b>Full access</b>. (Thực tế bạn có thể viết endpoint policy chỉ cho phép vài bucket.) Bấm <b>Create endpoint</b>.</li>
<li>Mở route table của private subnet, tab <b>Routes</b>. Có một route mới do AWS tự thêm: <b>Destination</b> là một <b>prefix list</b> (mã dạng <code>pl-…</code>) của S3, <b>Target</b> là gateway endpoint (mã dạng <code>vpce-…</code>).</li>
<li>Quay lại terminal của instance, chạy lại đúng lệnh <code>aws s3 ls</code> ở phần C. Lần này danh sách bucket hiện ra.</li>
<li>Chạy lại <code>curl -m 5 https://aws.amazon.com</code>: vẫn timeout.</li>
</ol>
<p><b>Quan sát:</b> gateway endpoint chỉ thêm <b>một route</b> cho các dải địa chỉ của S3 trong Region đó. Nó không phải lối ra internet. Instance không cần public IP, không cần NAT, và bạn không sửa gì trên instance cả.</p>

<h3>Điều gì vừa xảy ra?</h3>
<div class="flow"><span>EC2 trong private subnet</span><span>Route table: prefix list S3 → vpce</span><span>Gateway endpoint</span><span>Amazon S3 (cùng Region)</span></div>
<p>Gateway endpoint hoạt động ở tầng <b>route table</b>: lưu lượng tới S3 được dẫn qua mạng của AWS thay vì qua internet gateway hay NAT. Ứng dụng vẫn dùng tên DNS công khai quen thuộc của S3. Gateway endpoint <b>không dùng AWS PrivateLink</b> và không tạo network interface nào trong subnet, khác với interface endpoint.</p>
<p>Vì prefix list gắn với một Region, lưu lượng tới S3 ở <b>Region khác</b> không đi qua gateway endpoint mà theo các route còn lại (trong lab là không có đường nào). Đó là lý do bạn phải truyền <code>--region</code> đúng với Region của VPC.</p>

<h3>NAT gateway, gateway endpoint, interface endpoint</h3>
<table>
<tr><th></th><th>NAT gateway</th><th>Gateway endpoint</th><th>Interface endpoint</th></tr>
<tr><td>Dùng để</td><td>Private subnet đi ra <b>internet</b> (mọi đích)</td><td>Tới <b>S3 và DynamoDB</b></td><td>Tới rất nhiều dịch vụ AWS và dịch vụ qua PrivateLink</td></tr>
<tr><td>Cách hoạt động</td><td>Route <code>0.0.0.0/0</code> tới NAT trong public subnet</td><td>Route prefix list tới endpoint</td><td>Network interface có private IP trong subnet</td></tr>
<tr><td>Chi phí</td><td>Theo giờ + theo dữ liệu xử lý</td><td><b>Không có phí bổ sung</b></td><td>Theo giờ + theo dữ liệu xử lý</td></tr>
<tr><td>Truy cập từ on-premises, VPC khác Region, qua transit gateway</td><td>Không áp dụng</td><td><b>Không</b></td><td>Có</td></tr>
<tr><td>Kiểm soát</td><td>Route table, NACL</td><td>Endpoint policy, bucket policy với <code>aws:sourceVpce</code></td><td>Security group, endpoint policy</td></tr>
</table>
<p>Quy tắc chọn cho đề thi: lưu lượng từ trong VPC tới <b>S3 hoặc DynamoDB</b> và đề hỏi tiết kiệm → gateway endpoint. Cần tới S3 từ <b>on-premises</b> qua Direct Connect hoặc VPN, hoặc từ VPC ở Region khác → interface endpoint. Cần ra internet nói chung (tải bản vá, gọi API bên ngoài) → NAT gateway, và vẫn nên thêm gateway endpoint để lưu lượng S3 không bị tính phí xử lý của NAT. Bài 4-7 phân tích kỹ các khoản phí này.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Mỗi đêm, một nhóm EC2 instance trong private subnet của BánhNgon nén ảnh sản phẩm và ghi hàng trăm GB vào S3. Toàn bộ lưu lượng đó đang đi qua NAT gateway, và dòng "NAT gateway data processing" trên hóa đơn lớn hơn cả tiền EC2. Minh thêm một gateway endpoint cho S3 vào route table của các private subnet: không đổi dòng code nào, lưu lượng tới S3 tự đi theo route cụ thể hơn và phí xử lý của NAT cho phần đó biến mất. Sau đó Minh thêm bucket policy chỉ chấp nhận request đi qua đúng endpoint ấy (điều kiện <code>aws:sourceVpce</code>), nên dữ liệu ảnh gốc không thể bị đọc từ ngoài VPC.</p>
</div>

<h3>Bẫy và liên hệ đề thi</h3>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li><b>"Gateway endpoint dùng được cho mọi dịch vụ."</b> Chỉ S3 và DynamoDB. Dịch vụ khác (SQS, ECR, Secrets Manager, Systems Manager…) cần interface endpoint.</li>
<li><b>Chọn NAT gateway chỉ để tới S3.</b> Chạy được nhưng tốn tiền không cần thiết; đề hỏi "most cost-effective" thì đây là đáp án nhiễu.</li>
<li><b>Dùng gateway endpoint từ on-premises.</b> Không được; lưu lượng từ ngoài VPC không dùng được gateway endpoint.</li>
<li><b>Quên gắn route table.</b> Endpoint tạo xong mà không tích route table của subnet cần dùng thì không có route nào được thêm.</li>
<li><b>Nhầm lỗi mạng với lỗi quyền.</b> Treo và timeout là thiếu đường đi; "Access Denied" là thiếu quyền (IAM, bucket policy, endpoint policy).</li>
<li><b>Bucket policy khóa theo <code>aws:sourceVpce</code> rồi tự khóa mình.</b> Sau đó Console cũng không đọc được bucket, vì Console không đi qua endpoint.</li>
</ul>
</div>

<div class="box exam"><b>🎯 Liên hệ đề thi</b>
<ul>
<li>"Private subnet instances access S3 / DynamoDB <b>without traversing the internet</b>, lowest cost" → gateway VPC endpoint.</li>
<li>"Reduce NAT gateway data processing charges for S3 traffic" → thêm gateway endpoint.</li>
<li>"Restrict bucket access to requests from a specific VPC" → bucket policy với <code>aws:sourceVpce</code> hoặc <code>aws:sourceVpc</code>.</li>
<li>"Access S3 privately from on-premises over Direct Connect" → interface endpoint cho S3.</li>
<li>"Connect to instances in a private subnet without a bastion host or public IP" → EC2 Instance Connect Endpoint hoặc Session Manager của AWS Systems Manager.</li>
<li>"Instances in a private subnet need to download patches from the internet" → NAT gateway trong public subnet.</li>
</ul>
</div>

<h3>Dọn dẹp tài nguyên</h3>
<div class="box trap"><b>⚠️ Dọn dẹp cuối lab</b>
<p>Xóa theo đúng thứ tự, trong đúng Region đã làm lab:</p>
<ul>
<li><b>EC2:</b> chọn instance <code>banhngon-lab-private</code>, <b>Instance state</b>, <b>Terminate (delete) instance</b>. Chờ tới trạng thái Terminated. Đây là thứ duy nhất tính phí theo thời gian trong lab.</li>
<li><b>VPC, Endpoints:</b> xóa <b>EC2 Instance Connect Endpoint</b> và <b>gateway endpoint S3</b> (chọn, <b>Actions</b>, <b>Delete VPC endpoints</b>). Chờ xóa xong.</li>
<li><b>VPC:</b> chọn VPC <code>banhngon-lab</code>, <b>Actions</b>, <b>Delete VPC</b>. Thao tác này xóa luôn subnet, route table, internet gateway và security group của VPC. Nếu báo còn phụ thuộc, kiểm tra instance đã Terminated và endpoint đã xóa xong chưa.</li>
<li><b>IAM:</b> xóa role <code>banhngon-lab-ec2-s3-read</code>.</li>
<li><b>Kiểm tra lần cuối:</b> trong VPC console, mục <b>NAT gateways</b> và <b>Elastic IPs</b> phải trống; trong EC2, mục <b>Volumes</b> không còn volume nào của lab.</li>
<li>Bucket S3 dùng để thử (nếu bạn tạo riêng cho lab): Empty rồi Delete.</li>
</ul></div>
`,
    summary: [
      "Subnet là public khi route table của nó có route tới internet gateway; private subnet mặc định không có đường ra.",
      "Gateway VPC endpoint chỉ hỗ trợ S3 và DynamoDB, hoạt động bằng một route prefix list trong route table, không có phí bổ sung.",
      "Gateway endpoint không dùng PrivateLink, chỉ dùng được từ trong VPC cùng Region; từ on-premises hoặc Region khác cần interface endpoint.",
      "NAT gateway dành cho việc ra internet và tính phí theo giờ lẫn theo dữ liệu; đừng dùng nó chỉ để tới S3.",
      "Quyền IAM và đường mạng là hai lớp độc lập: thiếu quyền thì bị từ chối ngay, thiếu đường thì treo và timeout.",
      "EC2 Instance Connect Endpoint cho phép SSH vào instance không có public IP mà không cần bastion host.",
      "Siết truy cập S3 theo đường đi bằng endpoint policy và bucket policy với aws:sourceVpce."
    ],
    terms: [
      ["Gateway VPC endpoint", "Endpoint dạng route trong route table, chỉ cho S3 và DynamoDB, không phí bổ sung"],
      ["Interface VPC endpoint", "Endpoint dạng network interface có private IP, dùng AWS PrivateLink, có phí"],
      ["Prefix list", "Tập các dải địa chỉ IP của một dịch vụ AWS trong một Region, dùng làm destination của route"],
      ["NAT gateway", "Dịch vụ cho private subnet đi ra internet; tính phí theo giờ và theo dữ liệu"],
      ["Internet gateway", "Cổng nối VPC với internet; route tới nó làm subnet thành public"],
      ["Route table", "Bảng quy tắc quyết định lưu lượng từ subnet đi đâu"],
      ["Endpoint policy", "Policy gắn trên VPC endpoint, giới hạn những gì được gọi qua endpoint"],
      ["aws:sourceVpce", "Condition key dùng trong bucket policy để chỉ nhận request qua một VPC endpoint cụ thể"],
      ["EC2 Instance Connect Endpoint", "Endpoint cho phép kết nối tới instance private mà không cần bastion host hay public IP"],
      ["Instance profile", "Vỏ bọc gắn IAM role vào EC2 instance để ứng dụng nhận credential tạm thời"]
    ]
  },
// ───────────────────────── 5-4 ─────────────────────────
  {
    id: "5-4",
    module: 5,
    title: "Lab 4: API serverless nhỏ với Lambda và DynamoDB on-demand",
    mins: 35,
    goals: [
      "Tạo bảng DynamoDB ở chế độ on-demand và một Lambda function đọc ghi bảng đó",
      "Cấp quyền tối thiểu cho execution role thay vì dùng quyền rộng",
      "Gọi function bằng test event và (tùy chọn) qua function URL, rồi đọc log trong CloudWatch Logs",
      "So sánh function URL với Amazon API Gateway và giải thích vì sao kiến trúc này không tốn tiền khi không có request"
    ],
    html: `
<h3>Kiến trúc của lab</h3>
<p>Bạn dựng phiên bản nhỏ nhất của một mẫu kiến trúc xuất hiện rất nhiều trong đề SAA-C03: một API <b>serverless</b> lưu dữ liệu vào bảng key-value.</p>
<div class="flow"><span>Client (trình duyệt, curl)</span><span>Function URL hoặc API Gateway</span><span>AWS Lambda</span><span>Amazon DynamoDB (on-demand)</span></div>
<p>Không có server nào để vá, không có instance nào chạy chờ. Khi không ai gọi, phần compute và phần throughput của database không phát sinh phí; bạn chỉ trả cho dữ liệu đang lưu. Đây là lý do mẫu này là đáp án quen thuộc cho các đề có cụm "unpredictable traffic", "minimize operational overhead" hoặc "pay only for what you use".</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Thuê một đầu bếp theo tháng (EC2 chạy liên tục) thì có khách hay không vẫn trả lương. <b>Lambda</b> giống gọi đầu bếp theo từng món: có đơn thì bếp xuất hiện, nấu xong thì đi, bạn trả theo số món và thời gian nấu. <b>DynamoDB on-demand</b> giống kho nguyên liệu tính tiền theo từng lần lấy và cất hàng, không thu phí giữ chỗ cho công suất. Ngày vắng khách, hóa đơn gần như bằng không; ngày lễ đông gấp trăm lần, cả hai tự co giãn theo.</p>
</div>

<h3>Chi phí và chuẩn bị</h3>
<ul>
<li><b>AWS Lambda:</b> tính theo số request và thời gian chạy. Free Tier của Lambda gồm <b>một triệu request</b> và <b>400.000 GB-giây</b> mỗi tháng; lab dùng vài chục request.</li>
<li><b>DynamoDB on-demand:</b> tính theo từng request đọc ghi; bảng không có lưu lượng thì không bị tính phí throughput. Lab ghi vài item nhỏ.</li>
<li><b>CloudWatch Logs:</b> Lambda tự ghi log; lượng log của lab rất nhỏ nhưng log group <b>không tự xóa</b>, nên có trong danh sách dọn dẹp.</li>
<li><b>Function URL:</b> không có phí riêng, nhưng ở phần D nó mở function ra internet. Làm xong phải xóa ngay.</li>
<li>Lab không dùng VPC, NAT gateway hay load balancer. Làm trong một Region.</li>
</ul>

<h3>Các bước thực hành</h3>
<h4>Phần A: Tạo bảng DynamoDB</h4>
<ol>
<li>Mở <b>DynamoDB</b> console, <b>Tables</b>, <b>Create table</b>.</li>
<li><b>Table name</b>: <code>BanhNgonOrders</code>. <b>Partition key</b>: <code>orderId</code>, kiểu String. Không cần sort key.</li>
<li>Ở <b>Table settings</b>, chọn <b>Customize settings</b> chỉ để <b>xem</b>: mục <b>Capacity mode</b> có hai lựa chọn <b>On-demand</b> và <b>Provisioned</b>. Bảo đảm đang chọn <b>On-demand</b>. Xem thêm mục <b>Table class</b> (Standard và Standard-IA) và mã hóa (mặc định bảng luôn được mã hóa at rest).</li>
<li>Bấm <b>Create table</b> và chờ trạng thái <b>Active</b>.</li>
</ol>
<p><b>Quan sát:</b> bạn không khai số server, dung lượng đĩa hay schema cho các thuộc tính khác; chỉ có khóa chính là bắt buộc. Với provisioned mode, bạn sẽ phải khai read và write capacity units và trả tiền theo mức đã khai, dù dùng hết hay không.</p>

<h4>Phần B: Tạo Lambda function và cấp quyền tối thiểu</h4>
<ol>
<li>Mở <b>Lambda</b> console và tạo function mới (Console hiện nay gọi loại function thông thường là <b>Event Function</b>, nên nút tạo có tên <b>Create Event Function</b>). Chọn <b>Author from scratch</b>.</li>
<li>Tên: <code>banhngon-orders</code>. <b>Runtime</b>: bản Python mới nhất trong danh sách. Giữ lựa chọn tạo execution role mới với quyền cơ bản. Bấm tạo.</li>
<li>Trong trình soạn code, thay nội dung file bằng đoạn sau rồi bấm <b>Deploy</b>:
<pre style="overflow-x:auto">import json
import boto3

table = boto3.resource("dynamodb").Table("BanhNgonOrders")

def lambda_handler(event, context):
    data = event
    if event.get("body"):
        data = json.loads(event["body"])
    elif event.get("queryStringParameters"):
        data = event["queryStringParameters"]

    if data.get("action") == "put":
        table.put_item(Item={
            "orderId": data["orderId"],
            "cake": data["cake"],
            "qty": data["qty"],
        })
        body = {"saved": data["orderId"]}
    else:
        result = table.get_item(Key={"orderId": data["orderId"]})
        body = result.get("Item", {})

    return {
        "statusCode": 200,
        "body": json.dumps(body, default=str),
    }</pre></li>
<li>Mở tab <b>Test</b>, tạo test event tên <code>put</code> với nội dung:<br><code>{"action": "put", "orderId": "A001", "cake": "tiramisu", "qty": 2}</code><br>Bấm <b>Test</b>.</li>
<li>Kết quả là lỗi <b>AccessDeniedException</b>: execution role mặc định chỉ có quyền ghi log vào CloudWatch Logs, chưa có quyền nào trên DynamoDB. Đây là điều ta muốn thấy.</li>
<li>Mở tab <b>Configuration</b>, <b>Permissions</b>, bấm vào tên role để sang IAM. Chọn <b>Add permissions</b>, <b>Create inline policy</b>. Dịch vụ: DynamoDB. Actions: chỉ <code>GetItem</code> và <code>PutItem</code>. Resources: chỉ định ARN của bảng <code>BanhNgonOrders</code> (nhập Region, account ID và tên bảng). Đặt tên policy và lưu.</li>
<li>Quay lại Lambda, bấm <b>Test</b> lần nữa. Lần này kết quả có <code>statusCode</code> 200.</li>
</ol>
<p><b>Quan sát:</b> function không chứa access key nào. Nó nhận credential tạm thời từ <b>execution role</b>. Policy bạn viết là <b>least privilege</b>: hai action, một bảng. Managed policy <code>AmazonDynamoDBFullAccess</code> cũng làm test chạy được, và chính vì thế nó là đáp án nhiễu quen thuộc.</p>

<h4>Phần C: Đọc lại dữ liệu và xem log</h4>
<ol>
<li>Tạo test event thứ hai tên <code>get</code>: <code>{"orderId": "A001"}</code>. Bấm <b>Test</b>: phần body trả về đơn hàng vừa lưu.</li>
<li>Mở <b>DynamoDB</b> console, chọn bảng, <b>Explore table items</b>: item <code>A001</code> nằm đó với ba thuộc tính. Thử thêm thủ công một item có thêm thuộc tính <code>note</code>: DynamoDB không bắt các item phải có cùng tập thuộc tính.</li>
<li>Trở lại Lambda, tab <b>Monitor</b>, mở <b>CloudWatch Logs</b>. Mỗi lần gọi có dòng <code>REPORT</code> ghi <b>Duration</b>, <b>Billed Duration</b>, <b>Memory Size</b> và <b>Max Memory Used</b>. Lần gọi đầu tiên có thêm <b>Init Duration</b>: đó là cold start.</li>
<li>Mở <b>Configuration</b>, <b>General configuration</b> và xem hai thông số bạn chỉnh được: <b>Memory</b> và <b>Timeout</b>. Không cần đổi.</li>
</ol>
<p><b>Quan sát:</b> chi phí Lambda phụ thuộc vào số request, thời gian chạy và lượng memory cấp phát; dòng REPORT cho bạn đúng các con số đó. Tăng memory cũng tăng CPU, nên đôi khi function chạy nhanh hơn và tổng chi phí không tăng.</p>

<h4>Phần D (tùy chọn): Gọi qua function URL</h4>
<ol>
<li>Trong Lambda, tab <b>Configuration</b>, mục <b>Function URL</b>, bấm <b>Create function URL</b>.</li>
<li><b>Auth type</b> có hai lựa chọn: <b>AWS_IAM</b> (chỉ danh tính IAM được cấp quyền mới gọi được, request phải được ký) và <b>NONE</b> (ai có URL cũng gọi được). Để thử bằng trình duyệt, chọn <b>NONE</b> và hiểu rằng <b>function của bạn đang công khai trên internet</b>. Lưu lại.</li>
<li>Sao chép URL, mở trong trình duyệt và thêm vào cuối: <code>?orderId=A001</code>. Trình duyệt hiện JSON của đơn hàng.</li>
<li>Thử một mã không tồn tại, ví dụ <code>?orderId=ZZZ</code>: kết quả là <code>{}</code>.</li>
<li><b>Xóa function URL ngay</b> khi thử xong (mục Function URL, <b>Delete</b>).</li>
</ol>
<p><b>Quan sát:</b> function URL là một HTTPS endpoint riêng của function, chỉ truy cập qua internet công khai. Nó không có API key, usage plan, request validation hay tích hợp với AWS WAF như API Gateway. Vì vậy trong lab ta xóa nó ngay; trong hệ thống thật, API công khai thường đặt sau API Gateway hoặc CloudFront.</p>

<h3>Function URL hay Amazon API Gateway?</h3>
<table>
<tr><th>Nhu cầu</th><th>Function URL</th><th>API Gateway</th></tr>
<tr><td>Một endpoint HTTPS đơn giản cho một function (webhook, công cụ nội bộ)</td><td>Phù hợp</td><td>Thừa</td></tr>
<tr><td>Nhiều route, nhiều function sau một API</td><td>Không</td><td>Phù hợp</td></tr>
<tr><td>Xác thực</td><td>AWS_IAM hoặc NONE</td><td>IAM, Lambda authorizer, Amazon Cognito, JWT (tùy loại API)</td></tr>
<tr><td>Throttling theo client, API key, usage plan</td><td>Không (chỉ giới hạn được bằng reserved concurrency)</td><td>Có (REST API)</td></tr>
<tr><td>Caching phản hồi, request validation</td><td>Không</td><td>Có (REST API)</td></tr>
<tr><td>WebSocket</td><td>Không</td><td>Có (WebSocket API)</td></tr>
</table>
<p>Trong đề thi, khi kịch bản nhắc tới "REST API", "throttle requests per customer", "API keys", "authorize with Cognito user pools" thì đáp án là API Gateway đứng trước Lambda.</p>

<h3>Những giới hạn của Lambda cần nhớ khi chọn đáp án</h3>
<table>
<tr><th>Thông số</th><th>Giá trị theo tài liệu hiện hành</th><th>Ý nghĩa khi thiết kế</th></tr>
<tr><td>Thời gian chạy tối đa của một lần gọi</td><td><b>30 phút</b> (1.800 giây)</td><td>Việc chạy lâu hơn cần AWS Batch, Amazon ECS trên Fargate, hoặc chia nhỏ bằng AWS Step Functions</td></tr>
<tr><td>Memory</td><td>128 MB đến 10.240 MB</td><td>CPU tăng theo memory</td></tr>
<tr><td>Payload gọi đồng bộ</td><td>6 MB cho request và 6 MB cho response</td><td>File lớn nên tải thẳng lên S3 (presigned URL), không đi qua Lambda</td></tr>
<tr><td>Concurrency mặc định mỗi Region</td><td>1.000 (tài khoản mới có thể thấp hơn)</td><td>Dùng reserved concurrency để giữ chỗ hoặc chặn trần cho một function</td></tr>
</table>
<p><b>Lưu ý:</b> nhiều tài liệu ôn thi và đề luyện cũ ghi thời gian chạy tối đa của Lambda là <b>15 phút</b>. Tài liệu AWS hiện hành ghi 30 phút. Dù con số nào, cách suy luận trong đề không đổi: việc chạy <b>hàng giờ</b> hoặc cần trạng thái lâu dài thì Lambda không phải đáp án.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon muốn có trang "tra cứu đơn hàng" cho khách. Lưu lượng rất thất thường: ngày thường vài trăm lượt, trước Tết tăng vọt vài chục lần trong vài giờ. Minh cân nhắc hai cách. Cách một: hai EC2 instance sau một Application Load Balancer cùng một RDS instance, chạy 24/7, phần lớn thời gian gần như không tải. Cách hai: API Gateway, Lambda và một bảng DynamoDB on-demand với khóa <code>orderId</code>. Minh chọn cách hai: không có gì để vá hay scale bằng tay, chi phí bám theo số lượt tra cứu, và truy vấn luôn là "lấy một đơn theo mã", đúng kiểu truy cập key-value mà DynamoDB làm tốt nhất. Nếu sau này lưu lượng trở nên đều và dự đoán được, Minh có thể chuyển bảng sang provisioned mode kèm auto scaling để giảm chi phí.</p>
</div>

<h3>Bẫy và liên hệ đề thi</h3>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li><b>"Serverless thì luôn rẻ hơn."</b> Với tải cao và đều suốt ngày, EC2 hoặc container với Savings Plans có thể rẻ hơn. Serverless thắng khi tải thất thường hoặc thấp.</li>
<li><b>On-demand cho mọi bảng.</b> Tải ổn định, dự đoán được thì provisioned mode kèm auto scaling thường tiết kiệm hơn.</li>
<li><b>Gắn quyền rộng cho execution role.</b> <code>AmazonDynamoDBFullAccess</code> hay <code>AdministratorAccess</code> làm mọi thứ chạy, nhưng sai nguyên tắc least privilege.</li>
<li><b>Function URL với auth type NONE trong production.</b> Ai có URL cũng gọi được và bạn trả tiền cho mọi lần gọi.</li>
<li><b>Đặt Lambda vào VPC khi không cần.</b> Function trong VPC muốn gọi DynamoDB phải có gateway endpoint hoặc NAT gateway (xem lab 3). Chỉ đặt vào VPC khi cần tới tài nguyên private như RDS.</li>
<li><b>Quên log group.</b> Xóa function không xóa log group của nó.</li>
</ul>
</div>

<div class="box exam"><b>🎯 Liên hệ đề thi</b>
<ul>
<li>"Unpredictable / spiky traffic, <b>least operational overhead</b>, pay per use" → API Gateway + Lambda + DynamoDB on-demand.</li>
<li>"Key-value lookups with single-digit millisecond latency at any scale" → DynamoDB.</li>
<li>"Predictable, steady database traffic, minimize cost" → DynamoDB provisioned capacity với auto scaling (và reserved capacity nếu đề nhắc).</li>
<li>"Job runs for several hours" → không phải Lambda; chọn AWS Batch hoặc ECS trên Fargate.</li>
<li>"Lambda function needs to access DynamoDB securely" → execution role với policy tối thiểu, không dùng access key trong code.</li>
<li>"Throttle API requests per client / API keys" → API Gateway usage plans.</li>
</ul>
</div>

<h3>Dọn dẹp tài nguyên</h3>
<div class="box trap"><b>⚠️ Dọn dẹp cuối lab</b>
<ul>
<li><b>Function URL</b> (nếu đã tạo ở phần D): xóa trước tiên.</li>
<li><b>Lambda function</b> <code>banhngon-orders</code>: <b>Actions</b>, <b>Delete</b>, gõ xác nhận.</li>
<li><b>CloudWatch Logs:</b> mở CloudWatch, <b>Log groups</b>, xóa log group <code>/aws/lambda/banhngon-orders</code>.</li>
<li><b>IAM:</b> xóa execution role mà Lambda đã tạo (tên bắt đầu bằng <code>banhngon-orders-role-</code>) cùng inline policy của nó. Nếu Console đã tạo riêng một managed policy tên dạng <code>AWSLambdaBasicExecutionRole-…</code>, xóa luôn.</li>
<li><b>DynamoDB:</b> chọn bảng <code>BanhNgonOrders</code>, <b>Delete</b>. Bỏ chọn tạo backup trước khi xóa nếu Console hỏi, và xóa luôn CloudWatch alarm đi kèm nếu có.</li>
<li>Kiểm tra lại sau vài ngày: budget ở lab 1 không báo gì và Cost Explorer không có dòng chi phí lạ.</li>
</ul></div>
`,
    summary: [
      "API Gateway hoặc function URL + Lambda + DynamoDB on-demand là mẫu serverless trả tiền theo request, không tốn compute khi không có lưu lượng.",
      "DynamoDB on-demand hợp tải thất thường hoặc chưa biết; provisioned mode kèm auto scaling hợp tải đều và dự đoán được.",
      "Lambda nhận quyền qua execution role; cấp đúng action và đúng resource cần dùng, không dùng managed policy FullAccess.",
      "Function URL là HTTPS endpoint đơn giản với auth AWS_IAM hoặc NONE; cần throttling theo client, API key, authorizer, caching thì dùng API Gateway.",
      "Lambda có giới hạn thời gian chạy, memory, payload và concurrency; việc chạy hàng giờ không dành cho Lambda.",
      "Dòng REPORT trong CloudWatch Logs cho biết Duration, Billed Duration, memory đã dùng và cold start (Init Duration).",
      "Dọn dẹp gồm cả những thứ đi kèm: function URL, log group, execution role, bảng DynamoDB."
    ],
    terms: [
      ["Serverless", "Mô hình không quản lý server; trả tiền theo mức dùng thực tế"],
      ["Execution role", "IAM role mà Lambda function đảm nhận để gọi các dịch vụ AWS khác"],
      ["Function URL", "HTTPS endpoint riêng của một Lambda function, auth type AWS_IAM hoặc NONE"],
      ["On-demand capacity mode", "Chế độ DynamoDB tính tiền theo từng request, không cần khai công suất"],
      ["Provisioned capacity mode", "Chế độ DynamoDB khai trước read/write capacity units và trả theo mức đã khai"],
      ["Partition key", "Thuộc tính khóa chính quyết định item nằm ở partition nào"],
      ["Cold start", "Độ trễ khi Lambda phải khởi tạo môi trường chạy mới cho function"],
      ["Reserved concurrency", "Số lần chạy đồng thời giữ riêng và cũng là trần cho một function"],
      ["Least privilege", "Nguyên tắc chỉ cấp đúng quyền cần thiết cho công việc"],
      ["Billed Duration", "Thời gian chạy được dùng để tính tiền cho một lần gọi Lambda"]
    ]
  },
);
