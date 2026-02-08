// Catch-all API route

export default function handler(req, res) {
  const { slug } = req.query;
  
  res.status(200).json({
    message: 'Catch-all API route',
    slug: slug,
    path: req.url
  });
}