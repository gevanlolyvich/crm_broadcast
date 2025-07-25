import "../custom-pages-css.scss";

const EmailBroadcastsSentStatus = (props) => {

  return (
    <>
      <h1 className="page-title mb-3">Email Brodcast Sended Status</h1>
      <div className="iframe-container">
        <iframe src="https://bistro.jxboard.id/email_broadcast/views.php" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>


    </>
  );
};

export default EmailBroadcastsSentStatus;
