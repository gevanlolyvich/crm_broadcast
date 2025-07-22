import "../custom-pages-css.scss";

const EmailBroadcasts = (props) => {

  return (
    <>
      <h1 className="page-title mb-3">Email Broadcast</h1>
      <div className="iframe-container">
        <iframe src="http://172.16.0.11:8002/" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>


    </>
  );
};

export default EmailBroadcasts;
